"use client";

import { setGoing } from "@/server/actions";
import { ResultLine } from "@/ui/forms/ResultLine";
import { useAction } from "@/ui/forms/useAction";

interface GoingButtonProps {
  id: string;
  isGoing: boolean;
  count: number;
}

export function GoingButton({ id, isGoing, count }: GoingButtonProps) {
  const { run, isBusy, result } = useAction(setGoing);

  return (
    <>
      <div className="row">
        <button
          type="button"
          className="button big"
          aria-pressed={isGoing}
          disabled={isBusy}
          onClick={() => run(id, !isGoing)}
        >
          {isGoing ? "You're going" : "I'm going"}
        </button>
        <b>{count} going</b>
      </div>
      <ResultLine result={result} />
    </>
  );
}
