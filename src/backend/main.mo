import GridMixin "mixins/grid-api";
import ConsumerMixin "mixins/consumer-api";
import ConsumerTypes "types/consumer";
import ConsumerLib "lib/consumer";
import List "mo:core/List";

actor {
  // ── Consumer / notification / action / payment state ─────────────────────
  let consumerProfiles : List.List<ConsumerTypes.ConsumerProfile> = List.fromArray(ConsumerLib.seedProfiles());
  let notifications : List.List<ConsumerTypes.NotificationRecord> = List.empty();
  let actions : List.List<ConsumerTypes.ActionRecord> = List.empty();
  let paymentSessions : List.List<ConsumerTypes.PaymentSession> = List.empty();

  include GridMixin();
  include ConsumerMixin(consumerProfiles, notifications, actions, paymentSessions);
};
