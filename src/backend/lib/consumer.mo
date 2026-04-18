import Types "../types/consumer";
import List "mo:core/List";
import Time "mo:core/Time";

module {
  /// Returns all consumer profiles as a shared array.
  public func getProfiles(
    profiles : List.List<Types.ConsumerProfile>
  ) : [Types.ConsumerProfile] {
    profiles.toArray();
  };

  /// Updates or inserts a consumer profile for the given meterId.
  /// Returns the updated profile.
  public func upsertProfile(
    profiles : List.List<Types.ConsumerProfile>,
    meterId : Nat,
    ownerName : Text,
    mobileNumber : Text,
    email : Text,
    billId : Text,
  ) : Types.ConsumerProfile {
    let updated : Types.ConsumerProfile = {
      meterId = meterId;
      ownerName = ownerName;
      mobileNumber = mobileNumber;
      email = email;
      billId = billId;
    };
    var found = false;
    profiles.mapInPlace(func(p) {
      if (p.meterId == meterId) {
        found := true;
        updated;
      } else { p };
    });
    if (not found) {
      profiles.add(updated);
    };
    updated;
  };

  /// Builds a registration SMS message for a newly registered consumer.
  public func buildRegistrationSmsMessage(profile : Types.ConsumerProfile) : Text {
    "AuraGrid Alert: Namaste " # profile.ownerName # "! Aapka bijli meter (Bill ID: " # profile.billId # ") AuraGrid 3D Theft Detection System mein register ho gaya hai. Koi samasya ho toh sampark karein. -AuraGrid";
  };

  /// Builds a Fine SMS message.
  public func buildFineMessage(profile : Types.ConsumerProfile, amount : ?Float, reason : Text) : Text {
    let amtText = switch (amount) {
      case (?a) { "Rs." # debug_show(a) };
      case null { "applicable amount" };
    };
    "AuraGrid Notice: Priya " # profile.ownerName # "ji, aapke meter (Bill ID: " # profile.billId # ") par " # amtText # " ka fine lagaya gaya hai. Karan: " # reason # ". Turant bhugtan karein. -AuraGrid";
  };

  /// Builds a Warning SMS message.
  public func buildWarningMessage(profile : Types.ConsumerProfile, reason : Text) : Text {
    "AuraGrid Warning: " # profile.ownerName # "ji, aapke meter (Bill ID: " # profile.billId # ") par bijli chori ki aashanka hai. Karan: " # reason # ". Kripya isko turant theek karein warna action liya jayega. -AuraGrid";
  };

  /// Builds a Cutoff SMS message.
  public func buildCutoffMessage(profile : Types.ConsumerProfile, reason : Text) : Text {
    "AuraGrid URGENT: " # profile.ownerName # "ji, aapke meter (Bill ID: " # profile.billId # ") ki bijli supply turant kat di gayi hai. Karan: " # reason # ". Bijli board se sampark karein. -AuraGrid";
  };

  /// Creates a SmsOnRegister notification record for a newly registered consumer.
  public func buildRegistrationNotif(
    id : Nat,
    profile : Types.ConsumerProfile,
    status : Types.NotifStatus,
  ) : Types.NotificationRecord {
    {
      id = id;
      meterId = profile.meterId;
      ownerName = profile.ownerName;
      mobileNumber = profile.mobileNumber;
      email = profile.email;
      notifType = #SmsOnRegister;
      message = buildRegistrationSmsMessage(profile);
      timestamp = Time.now();
      status = status;
    };
  };

  /// Adds a notification record to the log with the given status. Returns the assigned id.
  public func addNotification(
    notifications : List.List<Types.NotificationRecord>,
    nextId : Nat,
    meterId : Nat,
    profile : Types.ConsumerProfile,
    notifType : Types.NotifType,
    message : Text,
    status : Types.NotifStatus,
  ) : Nat {
    let record : Types.NotificationRecord = {
      id = nextId;
      meterId = meterId;
      ownerName = profile.ownerName;
      mobileNumber = profile.mobileNumber;
      email = profile.email;
      notifType = notifType;
      message = message;
      timestamp = Time.now();
      status = status;
    };
    notifications.add(record);
    nextId;
  };

  /// Updates the status of a notification by id.
  public func updateNotifStatus(
    notifications : List.List<Types.NotificationRecord>,
    notifId : Nat,
    newStatus : Types.NotifStatus,
  ) {
    notifications.mapInPlace(func(n) {
      if (n.id == notifId) { { n with status = newStatus } } else { n };
    });
  };

  /// Returns all notification records as a shared array.
  public func getNotifications(
    notifications : List.List<Types.NotificationRecord>
  ) : [Types.NotificationRecord] {
    notifications.toArray();
  };

  /// Adds an action record to the log. Returns the assigned id.
  public func addAction(
    actions : List.List<Types.ActionRecord>,
    nextId : Nat,
    meterId : Nat,
    actionType : Types.ActionType,
    amount : ?Float,
    reason : Text,
  ) : Nat {
    let record : Types.ActionRecord = {
      id = nextId;
      meterId = meterId;
      actionType = actionType;
      amount = amount;
      reason = reason;
      timestamp = Time.now();
    };
    actions.add(record);
    nextId;
  };

  /// Returns all action records as a shared array.
  public func getActions(
    actions : List.List<Types.ActionRecord>
  ) : [Types.ActionRecord] {
    actions.toArray();
  };

  /// Adds a payment session record. Returns the assigned id.
  public func addPaymentSession(
    sessions : List.List<Types.PaymentSession>,
    nextId : Nat,
    meterId : Nat,
    billId : Text,
    ownerName : Text,
    amountINR : Nat,
    checkoutUrl : Text,
  ) : Nat {
    let record : Types.PaymentSession = {
      id = nextId;
      meterId = meterId;
      billId = billId;
      ownerName = ownerName;
      amountINR = amountINR;
      checkoutUrl = checkoutUrl;
      status = #Pending;
      timestamp = Time.now();
    };
    sessions.add(record);
    nextId;
  };

  /// Returns all payment sessions as a shared array.
  public func getPaymentSessionsList(
    sessions : List.List<Types.PaymentSession>
  ) : [Types.PaymentSession] {
    sessions.toArray();
  };

  /// Returns the seed consumer profiles for 10 Chandigarh sector meters.
  public func seedProfiles() : [Types.ConsumerProfile] {
    [
      { meterId = 0; ownerName = "Rajesh Kumar";   mobileNumber = "+919876543210"; email = "rajesh.kumar@gmail.com";   billId = "CHD-SEC7-001"  },
      { meterId = 1; ownerName = "Priya Sharma";   mobileNumber = "+919765432109"; email = "priya.sharma@yahoo.com";   billId = "CHD-SEC11-002" },
      { meterId = 2; ownerName = "Amit Singh";     mobileNumber = "+919654321098"; email = "amit.singh@outlook.com";   billId = "CHD-SEC15-003" },
      { meterId = 3; ownerName = "Sunita Verma";   mobileNumber = "+919543210987"; email = "sunita.verma@gmail.com";   billId = "CHD-SEC17-004" },
      { meterId = 4; ownerName = "Vikram Patel";   mobileNumber = "+919432109876"; email = "vikram.patel@gmail.com";   billId = "CHD-SEC21-005" },
      { meterId = 5; ownerName = "Meena Devi";     mobileNumber = "+919321098765"; email = "meena.devi@yahoo.com";     billId = "CHD-SEC22-006" },
      { meterId = 6; ownerName = "Suresh Gupta";   mobileNumber = "+919210987654"; email = "suresh.gupta@gmail.com";   billId = "CHD-SEC34-007" },
      { meterId = 7; ownerName = "Kavita Yadav";   mobileNumber = "+919109876543"; email = "kavita.yadav@outlook.com"; billId = "CHD-SEC43-008" },
      { meterId = 8; ownerName = "Harpreet Singh"; mobileNumber = "+918998765432"; email = "harpreet.singh@gmail.com"; billId = "CHD-IND1-009"  },
      { meterId = 9; ownerName = "Gurpreet Kaur";  mobileNumber = "+918887654321"; email = "gurpreet.kaur@yahoo.com";  billId = "MOH-IT-010"    },
    ];
  };
};
