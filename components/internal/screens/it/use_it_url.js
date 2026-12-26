"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { showPath } from "@/lib/workspace/navigate";

// The tracker's whole location lives in the query string — `?view=my-issues`,
// `?view=cycle&cycle=<id>`, `?issue=<id>` — so a refresh or a shared link lands
// on exactly the same surface. Nothing here pushes a new route.
export function useItUrl() {
  const pathname = usePathname();
  const params = useSearchParams();

  const view = params.get("view") || "all-issues";
  const issueId = params.get("issue");
  const cycleId = params.get("cycle");
  const divisionId = params.get("division");
  const teamTab = params.get("tab");

  const setParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === undefined || value === "") {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      const query = next.toString();
      showPath(query ? `${pathname}?${query}` : pathname, { replace: true });
    },
    [params, pathname],
  );

  // Switching view clears the entity params the previous view owned.
  const goToView = useCallback(
    (nextView, extra = {}) => {
      setParams({
        view: nextView === "all-issues" ? null : nextView,
        issue: null,
        cycle: null,
        division: null,
        tab: null,
        ...extra,
      });
    },
    [setParams],
  );

  const openIssue = useCallback((id) => setParams({ issue: id }), [setParams]);
  const closeIssue = useCallback(() => setParams({ issue: null }), [setParams]);

  return useMemo(
    () => ({
      view,
      issueId,
      cycleId,
      divisionId,
      teamTab,
      setParams,
      goToView,
      openIssue,
      closeIssue,
    }),
    [view, issueId, cycleId, divisionId, teamTab, setParams, goToView, openIssue, closeIssue],
  );
}
