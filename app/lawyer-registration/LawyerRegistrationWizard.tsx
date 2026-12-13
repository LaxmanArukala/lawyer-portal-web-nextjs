"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import {
  nextStep,
  prevStep,
  resetLawyerRegistration,
  updateDraft,
} from "../../lib/store/lawyerRegistrationSlice";
import { useAppDispatch, useAppSelector } from "../../lib/store/hooks";
import type { LawyerRegistrationDraft } from "../../lib/store/lawyerRegistrationSlice";
import { SIDE_PANELS } from "./content";
import LawyerRegistrationFormPanel from "./LawyerRegistrationFormPanel";
import LawyerRegistrationSidePanel from "./LawyerRegistrationSidePanel";
import { step0Error, step1Error, step2Error } from "./validation";

export default function LawyerRegistrationWizard() {
  const dispatch = useAppDispatch();
  const { draft: storedDraft, activeStep } = useAppSelector((s) => s.lawyerRegistration);
  // Password stays in local component state only — never in Redux.
  const [password, setPassword] = useState("");
  const [blockMessage, setBlockMessage] = useState<string | null>(null);

  const draft: LawyerRegistrationDraft = { ...storedDraft, password };
  const panel = SIDE_PANELS[activeStep] ?? SIDE_PANELS[0];

  const setField = (field: keyof LawyerRegistrationDraft, value: string | boolean) => {
    setBlockMessage(null);
    if (field === "password") {
      setPassword(String(value));
      return;
    }
    dispatch(updateDraft({ [field]: value }));
  };

  const handleNext = () => {
    if (activeStep === 0) {
      const err = step0Error(draft);
      if (err) {
        setBlockMessage(err);
        return;
      }
    }
    if (activeStep === 1) {
      const err = step1Error(draft);
      if (err) {
        setBlockMessage(err);
        return;
      }
    }
    setBlockMessage(null);
    dispatch(nextStep());
  };

  const handleBack = () => {
    setBlockMessage(null);
    dispatch(prevStep());
  };

  const handleCreateProfile = () => {
    const err = step2Error(draft);
    if (err) {
      setBlockMessage(err);
      return;
    }
    // TODO: send `draft` to the API once lawyer sign-up exists on the backend.
    alert("Profile created (demo). Connect your API here.");
    dispatch(resetLawyerRegistration());
    setPassword("");
    setBlockMessage(null);
  };

  return (
    <Box
      sx={{
        minHeight: "calc(100dvh - 9rem)",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        bgcolor: "#f8fafc",
      }}
    >
      <LawyerRegistrationSidePanel activeStep={activeStep} panel={panel} />
      <LawyerRegistrationFormPanel
        activeStep={activeStep}
        draft={draft}
        blockMessage={blockMessage}
        setField={setField}
        onBack={handleBack}
        onNext={handleNext}
        onCreateProfile={handleCreateProfile}
      />
    </Box>
  );
}
