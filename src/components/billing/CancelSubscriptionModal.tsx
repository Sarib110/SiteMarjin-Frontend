import { formatDate } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

/** Asks before stopping renewal, saying plainly what happens at the end of the paid period. */
export function CancelSubscriptionModal({
  open,
  planName,
  periodEndsAt,
  saving,
  error,
  onConfirm,
  onClose,
}: {
  open: boolean;
  planName: string;
  periodEndsAt: string | null;
  saving: boolean;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const until = periodEndsAt ? formatDate(periodEndsAt) : "the end of the period you have paid for";
  return (
    <Modal open={open} title="Cancel your subscription?" onClose={onClose}>
      <div className="flex flex-col gap-4 text-[13.5px] leading-relaxed text-body">
        <p>
          Your {planName} plan stays fully active until <span className="font-medium text-heading">{until}</span> and will
          not renew after that.
        </p>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[13px]">
          <li>After that date the workspace becomes read-only: everyone can still sign in, view and export.</li>
          <li>Your projects and data stay exactly as they are.</li>
          <li>You can keep the subscription, or start a new one, at any time.</li>
        </ul>
        {error && <p className="text-[13px] text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep my plan
          </Button>
          <Button variant="danger" loading={saving} onClick={onConfirm}>
            Cancel subscription
          </Button>
        </div>
      </div>
    </Modal>
  );
}
