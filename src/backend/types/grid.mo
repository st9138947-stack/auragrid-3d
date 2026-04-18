module {
  public type TransformerData = {
    id : Text;
    supplyTotal : Float;
    outputTotal : Float;
  };

  public type MeterReading = {
    id : Nat;
    name : Text;
    supply : Float;
    consumption : Float;
    lossPercent : Float;
    theftDetected : Bool;
    location : Text;
  };

  public type GridStatus = {
    transformer : TransformerData;
    meters : [MeterReading];
    systemEfficiency : Float;
    totalLoss : Float;
    gridStability : Float;
    timestamp : Int;
    theftDemoEnabled : Bool;
  };
};
