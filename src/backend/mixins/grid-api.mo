import Types "../types/grid";
import GridLib "../lib/grid";
import Time "mo:core/Time";

mixin () {
  var theftDemoEnabled : Bool = false;
  var tickCounter : Nat = 0;

  /// Returns the current simulated grid status.
  public query func getGridStatus() : async Types.GridStatus {
    GridLib.buildGridStatus(theftDemoEnabled, tickCounter, Time.now());
  };

  /// Toggles theft demo mode on or off.
  public func setTheftDemo(enabled : Bool) : async () {
    theftDemoEnabled := enabled;
  };

  /// Advances the simulation by one time step.
  public func tick() : async () {
    tickCounter += 1;
  };
};
