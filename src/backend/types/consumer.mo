import Common "common";

module {
  public type ConsumerProfile = {
    meterId : Nat;
    ownerName : Text;
    mobileNumber : Text;
    email : Text;
    billId : Text;
  };

  public type NotifType = {
    #Fine;
    #Warning;
    #Cutoff;
    #SmsOnRegister;
  };

  public type NotifStatus = {
    #Delivered;
    #Pending;
    #Failed;
  };

  public type NotificationRecord = {
    id : Nat;
    meterId : Nat;
    ownerName : Text;
    mobileNumber : Text;
    email : Text;
    notifType : NotifType;
    message : Text;
    timestamp : Common.Timestamp;
    status : NotifStatus;
  };

  public type ActionType = {
    #Fine;
    #Warning;
    #Cutoff;
  };

  public type ActionRecord = {
    id : Nat;
    meterId : Nat;
    actionType : ActionType;
    amount : ?Float;
    reason : Text;
    timestamp : Common.Timestamp;
  };

  public type PaymentStatus = {
    #Pending;
    #Success;
    #Cancelled;
  };

  public type PaymentSession = {
    id : Nat;
    meterId : Nat;
    billId : Text;
    ownerName : Text;
    amountINR : Nat;
    checkoutUrl : Text;
    status : PaymentStatus;
    timestamp : Common.Timestamp;
  };
};
