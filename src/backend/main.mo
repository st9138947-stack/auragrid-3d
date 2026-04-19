import GridMixin "mixins/grid-api";
import ConsumerMixin "mixins/consumer-api";
import ConsumerTypes "types/consumer";
import ConsumerLib "lib/consumer";

import Map "mo:core/Map";
import List "mo:core/List";


actor {
  // ── Consumer profiles: keyed by meterId for reliable upsert ──────────────
  // Enhanced orthogonal persistence keeps this alive across upgrades.
  let consumerProfiles : Map.Map<Nat, ConsumerTypes.ConsumerProfile> = Map.empty();

  // ── Notification and action logs ──────────────────────────────────────────
  let notifications : List.List<ConsumerTypes.NotificationRecord> = List.empty();
  let actions : List.List<ConsumerTypes.ActionRecord> = List.empty();

  // ── Seed guard: var persists across upgrades, guarantees seed runs exactly once ──
  var consumerSeeded : Bool = false;

  // ── One-time seed: only on very first canister init ever ─────────────────
  if (not consumerSeeded) {
    for ((k, v) in ConsumerLib.seedProfiles().values()) {
      consumerProfiles.add(k, v);
    };
    consumerSeeded := true;
  };

  include GridMixin();
  include ConsumerMixin(consumerProfiles, notifications, actions);
};
