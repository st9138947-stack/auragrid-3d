import ConsumerTypes "../types/consumer";
import ConsumerLib "../lib/consumer";
import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

mixin (
  consumerProfiles : Map.Map<Nat, ConsumerTypes.ConsumerProfile>,
  notifications : List.List<ConsumerTypes.NotificationRecord>,
  actions : List.List<ConsumerTypes.ActionRecord>
) {
  var nextNotifId : Nat = 0;
  var nextActionId : Nat = 0;

  // ── Configurable API keys (set at runtime before demo) ───────────────────
  var fast2SmsApiKey : Text = "";

  // ── IC management canister for HTTP outcalls ──────────────────────────────
  let ic = actor "aaaaa-aa" : actor {
    http_request : ({
      url : Text;
      max_response_bytes : ?Nat64;
      method : { #get; #head; #post };
      headers : [{ name : Text; value : Text }];
      body : ?Blob;
      transform : ?{
        function : shared query ({ response : { status : Nat; headers : [{ name : Text; value : Text }]; body : Blob }; context : Blob }) -> async { status : Nat; headers : [{ name : Text; value : Text }]; body : Blob };
        context : Blob;
      };
      is_replicated : ?Bool;
    }) -> async { status : Nat; headers : [{ name : Text; value : Text }]; body : Blob };
  };

  // ── Private: strip country code, keep last 10 digits ─────────────────────
  func stripCountryCode(mobile : Text) : Text {
    let raw = mobile.replace(#text "+", "").replace(#text "-", "").replace(#text " ", "");
    if (raw.size() > 10) {
      var result = "";
      var idx = 0;
      let start = raw.size() - 10 : Nat;
      for (ch in raw.toIter()) {
        if (idx >= start) {
          result := result # ch.toText();
        };
        idx += 1;
      };
      result;
    } else {
      raw;
    };
  };

  // ── Private: percent-encode text for URL query param ─────────────────────
  func encodeUriComponent(text : Text) : Text {
    var result = "";
    for (c in text.toIter()) {
      if (
        (c >= 'A' and c <= 'Z') or (c >= 'a' and c <= 'z') or
        (c >= '0' and c <= '9') or c == '-' or c == '_' or c == '.' or c == '~'
      ) {
        result := result # c.toText();
      } else if (c == ' ') {
        result := result # "%20";
      } else if (c == ':') {
        result := result # "%3A";
      } else if (c == '/') {
        result := result # "%2F";
      } else if (c == '?') {
        result := result # "%3F";
      } else if (c == '#') {
        result := result # "%23";
      } else if (c == '&') {
        result := result # "%26";
      } else if (c == '=') {
        result := result # "%3D";
      } else if (c == '+') {
        result := result # "%2B";
      } else if (c == ',') {
        result := result # "%2C";
      } else if (c == '!') {
        result := result # "%21";
      } else if (c == '@') {
        result := result # "%40";
      } else {
        let code = c.toNat32().toNat();
        result := result # "%" # natToHex2(code);
      };
    };
    result;
  };

  // ── Private: convert Nat to 2-digit uppercase hex ────────────────────────
  func natToHex2(n : Nat) : Text {
    let hexChars = ["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F"];
    let high = n / 16;
    let low = n % 16;
    if (high < 16) { hexChars[high] # hexChars[low] } else { "XX" };
  };

  // ── Private: send real SMS via Fast2SMS bulkV2 API ────────────────────────
  func sendFast2Sms(mobileNumber : Text, message : Text) : async ConsumerTypes.NotifStatus {
    if (fast2SmsApiKey == "") {
      return #Pending;
    };
    let cleanNumber = stripCountryCode(mobileNumber);
    let url = "https://www.fast2sms.com/dev/bulkV2?authorization=" # fast2SmsApiKey
      # "&route=q&message=" # encodeUriComponent(message)
      # "&language=english&flash=0&numbers=" # cleanNumber;
    try {
      let response = await ic.http_request({
        url = url;
        max_response_bytes = ?2000;
        method = #get;
        headers = [{ name = "cache-control"; value = "no-cache" }];
        body = null;
        transform = null;
        is_replicated = ?false;
      });
      if (response.status == 200) { #Delivered } else { #Failed };
    } catch (_) {
      #Failed;
    };
  };

  // ── Public API: configuration ─────────────────────────────────────────────

  /// Set the Fast2SMS API key for live SMS delivery.
  public func setFast2SmsApiKey(apiKey : Text) : async () {
    fast2SmsApiKey := apiKey;
  };

  // ── Public API: consumers ─────────────────────────────────────────────────

  /// Returns all registered consumer profiles.
  public query func getConsumerProfiles() : async [ConsumerTypes.ConsumerProfile] {
    ConsumerLib.getProfiles(consumerProfiles);
  };

  /// Creates or updates a consumer profile for the given meter.
  /// If mobileNumber is non-empty, automatically sends a live SmsOnRegister SMS.
  /// Returns true on success.
  public func updateConsumerProfile(
    meterId : Nat,
    ownerName : Text,
    mobileNumber : Text,
    email : Text,
    billId : Text,
  ) : async Bool {
    let profile = ConsumerLib.upsertProfile(consumerProfiles, meterId, ownerName, mobileNumber, email, billId);
    if (mobileNumber != "") {
      let id = nextNotifId;
      nextNotifId += 1;
      let message = ConsumerLib.buildRegistrationSmsMessage(profile);
      let smsStatus = await sendFast2Sms(mobileNumber, message);
      let notif = ConsumerLib.buildRegistrationNotif(id, profile, smsStatus);
      notifications.add(notif);
    };
    true;
  };

  // ── Public API: notifications ─────────────────────────────────────────────

  /// Sends a notification (Fine, Warning, Cutoff, or SmsOnRegister) to the consumer.
  /// Performs a real HTTP outcall to Fast2SMS if API key is set.
  /// Returns the assigned notification id.
  public func sendNotification(
    meterId : Nat,
    notifType : ConsumerTypes.NotifType,
    message : Text,
  ) : async Nat {
    let profile = switch (consumerProfiles.get(meterId)) {
      case (?p) { p };
      case null { Runtime.trap("Consumer profile not found for meterId: " # debug_show(meterId)) };
    };
    let id = nextNotifId;
    nextNotifId += 1;
    let smsStatus = await sendFast2Sms(profile.mobileNumber, message);
    ignore ConsumerLib.addNotification(notifications, id, meterId, profile, notifType, message, smsStatus);
    id;
  };

  /// Returns the full notification log.
  public query func getNotificationLog() : async [ConsumerTypes.NotificationRecord] {
    ConsumerLib.getNotifications(notifications);
  };

  // ── Public API: actions ───────────────────────────────────────────────────

  /// Issues a Fine, Warning, or Cutoff action against a meter.
  /// Sends a live SMS notification to the registered mobile number.
  /// Returns the assigned action id.
  public func issueAction(
    meterId : Nat,
    actionType : ConsumerTypes.ActionType,
    amount : ?Float,
    reason : Text,
  ) : async Nat {
    let id = nextActionId;
    nextActionId += 1;
    let assignedId = ConsumerLib.addAction(actions, id, meterId, actionType, amount, reason);
    switch (consumerProfiles.get(meterId)) {
      case (?p) {
        let notifType : ConsumerTypes.NotifType = switch (actionType) {
          case (#Fine) { #Fine };
          case (#Warning) { #Warning };
          case (#Cutoff) { #Cutoff };
        };
        let notifMessage = switch (actionType) {
          case (#Fine) { ConsumerLib.buildFineMessage(p, amount, reason) };
          case (#Warning) { ConsumerLib.buildWarningMessage(p, reason) };
          case (#Cutoff) { ConsumerLib.buildCutoffMessage(p, reason) };
        };
        let notifId = nextNotifId;
        nextNotifId += 1;
        let smsStatus = await sendFast2Sms(p.mobileNumber, notifMessage);
        ignore ConsumerLib.addNotification(notifications, notifId, meterId, p, notifType, notifMessage, smsStatus);
      };
      case null { /* no profile registered, skip notification */ };
    };
    assignedId;
  };

  /// Returns the full action log.
  public query func getActionLog() : async [ConsumerTypes.ActionRecord] {
    ConsumerLib.getActions(actions);
  };
};
