import Types "../types/grid";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Array "mo:core/Array";

module {
  let meterNames : [Text] = [
    "Sector 7",
    "Sector 11",
    "Sector 15",
    "Sector 17",
    "Sector 21",
    "Sector 22",
    "Sector 34",
    "Sector 43",
    "Industrial Area Phase 1",
    "Mohali IT Park",
  ];

  let meterLocations : [Text] = [
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Chandigarh, Punjab",
    "Industrial Area, Chandigarh",
    "Mohali, Punjab",
  ];

  /// Build a GridStatus snapshot from current simulation state.
  public func buildGridStatus(
    theftDemoEnabled : Bool,
    tick : Nat,
    timestamp : Int,
  ) : Types.GridStatus {
    let theftMeterIndex : Nat = tick % 10;
    let tickF : Float = tick.toFloat();

    let meters : [Types.MeterReading] = Array.tabulate<Types.MeterReading>(
      10,
      func(i) {
        let iF : Float = i.toFloat();
        // Oscillation: each meter has a slightly different phase
        let phase : Float = iF * 0.628; // ~pi/5 offset per meter
        let oscillation : Float = Float.sin(tickF * 0.15 + phase) * 2.5;
        let supply : Float = 45.0 + oscillation + iF * 0.3;

        // Normal consumption: 88% to 96% of supply with slight variation per meter
        let variation : Float = 0.88 + (Float.sin(tickF * 0.07 + iF * 1.1) * 0.04);
        let isTheftMeter : Bool = theftDemoEnabled and (i == theftMeterIndex);

        let consumption : Float = if (isTheftMeter) {
          // Theft meter: massive drop to ~45% of supply
          supply * 0.45
        } else {
          supply * variation
        };

        let lossPercent : Float = (supply - consumption) / supply * 100.0;

        {
          id = i;
          name = meterNames[i];
          supply = supply;
          consumption = consumption;
          lossPercent = lossPercent;
          theftDetected = isTheftMeter;
          location = meterLocations[i];
        };
      },
    );

    // Transformer aggregates
    var supplyTotal : Float = 0.0;
    var outputTotal : Float = 0.0;
    for (m in meters.vals()) {
      supplyTotal := supplyTotal + m.supply;
      outputTotal := outputTotal + m.consumption;
    };

    let systemEfficiency : Float = (outputTotal / supplyTotal) * 100.0;
    let totalLoss : Float = (supplyTotal - outputTotal) / supplyTotal * 100.0;

    // Grid stability: degraded when theft is active
    let stabilityVariation : Float = Float.sin(tickF * 0.2) * 1.5;
    let gridStability : Float = if (theftDemoEnabled) {
      72.0 + stabilityVariation
    } else {
      97.0 + stabilityVariation
    };

    let transformer : Types.TransformerData = {
      id = "TX-CHD-001";
      supplyTotal = supplyTotal;
      outputTotal = outputTotal;
    };

    {
      transformer = transformer;
      meters = meters;
      systemEfficiency = systemEfficiency;
      totalLoss = totalLoss;
      gridStability = gridStability;
      timestamp = timestamp;
      theftDemoEnabled = theftDemoEnabled;
    };
  };
};
