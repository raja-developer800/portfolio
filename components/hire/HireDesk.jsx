"use client";

import { useMemo, useState } from "react";
import { matchJob } from "@/lib/jobMatch";
import InterviewCard from "./InterviewCard";
import JobMatch from "./JobMatch";
import ResumeCard from "./ResumeCard";
import SiteCheck from "./SiteCheck";

/** Four tools for a hiring team. The job match also fills in the interview email. */
export default function HireDesk() {
  const [job, setJob] = useState("");
  const match = useMemo(() => matchJob(job), [job]);
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
        <JobMatch job={job} onChange={setJob} match={match} />
        <InterviewCard match={match} />
      </div>
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
        <SiteCheck />
        <ResumeCard className="lg:max-h-[51rem] lg:flex-1" />
      </div>
    </div>
  );
}
