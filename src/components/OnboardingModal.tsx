"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { onboardingService, Employee, JobDescription, SupportContact } from "@/services/onboardingService";
import { showError, showSuccess } from "@/utils/toast";
import { Loader2, Briefcase, Building2, User, AlertCircle, ChevronRight, Mail, Phone, RefreshCw, MessageSquare, ChevronDown, ChevronUp, PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingModalProps {
  onComplete: () => void;
  refreshTrigger?: number;
}

const OnboardingModal = ({ onComplete, refreshTrigger = 0 }: OnboardingModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRead, setHasRead] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [jobDescription, setJobDescription] = useState<JobDescription | null>(null);
  const [contacts, setContacts] = useState<SupportContact[]>([]);

  const checkStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasRead(false);
      setIsExpanded(false);
      
      const [emp, supportContacts] = await Promise.all([
        onboardingService.getCurrentEmployee(),
        onboardingService.getSupportContacts()
      ]);
      
      setEmployee(emp);
      setContacts(supportContacts);

      const jd = await onboardingService.getLatestJobDescription(emp.id);
      setJobDescription(jd);

      if (!jd) {
        setIsOpen(true);
        return;
      }

      const isAcknowledged = await onboardingService.checkAcknowledgmentStatus(
        emp.id,
        jd.id,
        jd.version
      );

      if (!isAcknowledged) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
        onComplete();
      }
    } catch (error) {
      showError("Failed to load onboarding data.");
    } finally {
      setIsLoading(false);
    }
  }, [onComplete]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus, refreshTrigger]);

  const handleAcknowledge = async () => {
    if (!employee || !jobDescription || !hasRead) return;

    try {
      setIsSubmitting(true);
      
      await onboardingService.saveAcknowledgment({
        employeeId: employee.id,
        jobDescriptionId: jobDescription.id,
        version: jobDescription.version,
        acknowledgedAt: new Date().toISOString(),
      });

      showSuccess("Acknowledgment recorded successfully.");
      setIsOpen(false);
      onComplete();
    } catch (error: any) {
      showError(error.message || "Failed to save acknowledgment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSupportAction = (action: string) => {
    showSuccess(`${action} request sent successfully.`);
  };

  if (isLoading) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[95vh] p-0 border-none shadow-2xl bg-white rounded-2xl md:rounded-3xl flex flex-col overflow-hidden">
        {/* Faint Celebration Background */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/confetti.png')] bg-repeat" />
        </div>

        <div className="h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 w-full shrink-0 relative z-10" />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 md:space-y-6 custom-scrollbar relative z-10">
          <DialogHeader className="text-center">
            <DialogTitle className="text-lg md:text-2xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4 md:mb-6">
              Welcome to Cenomi Centers, <br />
              <span className="text-indigo-600 inline-flex items-center gap-2">
                {employee?.name}!
                <PartyPopper className="w-5 h-5 md:w-6 md:h-6 text-indigo-400 opacity-60" />
              </span>
            </DialogTitle>
            
            <DialogDescription className="text-slate-500 text-[10px] md:text-sm max-w-2xl leading-relaxed mx-auto">
              <p>We’re excited to have you on board and look forward to the impact you’ll create with us. As part of your journey, please review and acknowledge your job description and qualifications below. Our goal is to make your experience smooth, connected, and empowering from day one.</p>
            </DialogDescription>
          </DialogHeader>

          <div className="relative group">
            <div className="relative bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg md:rounded-xl overflow-hidden">
              <div className="bg-slate-50/50 px-3 md:px-4 py-1.5 md:py-2 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {jobDescription ? "Job Description & Qualifications" : "Support & Assistance"}
                </h3>
                {jobDescription && (
                  <span className="text-[8px] md:text-[9px] font-medium bg-white border border-slate-200 px-1.5 py-0.5 rounded-full text-slate-400">
                    v{jobDescription.version}
                  </span>
                )}
              </div>
              
              <div className="p-3 md:p-6">
                {!jobDescription ? (
                  <div className="space-y-4 md:space-y-6">
                    <div className="flex flex-col items-center justify-center text-center space-y-2 md:space-y-3 mb-2 md:mb-4">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-amber-50 flex items-center justify-center shadow-inner">
                        <AlertCircle className="w-6 h-6 md:w-8 md:h-8 text-amber-500" />
                      </div>
                      <div className="max-w-md">
                        <p className="text-slate-900 text-sm md:text-lg font-bold">Job Description Not Available</p>
                        <p className="text-slate-500 text-[10px] md:text-sm mt-0.5">Your specific job description hasn't been linked to your account yet.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                      {contacts.map((contact, idx) => (
                        <div key={idx} className="p-3 md:p-4 rounded-lg md:rounded-xl bg-slate-50 border border-slate-100 space-y-2 md:space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-indigo-600 mb-0.5">{contact.role}</p>
                              <p className="text-xs md:text-base font-bold text-slate-900">{contact.name}</p>
                            </div>
                            <div className="w-7 h-7 md:w-8 md:h-8 rounded-md md:rounded-lg bg-white shadow-sm flex items-center justify-center">
                              {contact.role.includes("HR") ? <Building2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-400" /> : <User className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-400" />}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-[10px] md:text-xs text-slate-600 hover:text-indigo-600 transition-colors">
                              <Mail className="w-3 h-3 md:w-3.5 md:h-3.5" />
                              {contact.email}
                            </a>
                            <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-[10px] md:text-xs text-slate-600 hover:text-indigo-600 transition-colors">
                              <Phone className="w-3 h-3 md:w-3.5 md:h-3.5" />
                              {contact.phone}
                            </a>
                          </div>
                          <Button 
                            variant="outline" 
                            className="w-full h-7 md:h-9 rounded-md md:rounded-lg border-slate-200 hover:bg-white hover:border-indigo-200 hover:text-indigo-600 font-bold text-[9px] md:text-[10px]"
                            onClick={() => handleSupportAction(`Contact ${contact.role}`)}
                          >
                            Send Message
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <Button 
                        className="flex-1 h-10 md:h-12 rounded-lg md:rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-none font-bold flex gap-2 text-[10px] md:text-xs"
                        onClick={() => handleSupportAction("Request Job Description")}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Request Job Description
                      </Button>
                      <Button 
                        variant="outline"
                        className="flex-1 h-10 md:h-12 rounded-lg md:rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 font-bold flex gap-2 text-[10px] md:text-xs"
                        onClick={checkStatus}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Try Again
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 md:space-y-4">
                    {/* Brief Job Description - Always Visible */}
                    <div>
                      <h4 className="text-xs md:text-sm font-bold text-slate-900 mb-1">{jobDescription.title}</h4>
                      <p className="text-slate-600 leading-relaxed text-[10px] md:text-xs">{jobDescription.content}</p>
                    </div>

                    {/* Detailed Qualifications - Collapsible */}
                    <div className={cn(
                      "relative transition-all duration-500 ease-in-out overflow-hidden",
                      !isExpanded ? "max-h-0" : "max-h-[2000px]"
                    )}>
                      <div className="space-y-4 pt-2 border-t border-slate-100 mt-2">
                        {jobDescription.sections.map((section, idx) => (
                          <div key={idx} className="space-y-1.5">
                            <h5 className="text-[10px] md:text-xs font-bold text-indigo-600 flex items-center gap-1.5">
                              <div className="w-1 h-1 rounded-full bg-indigo-600" />
                              {section.title}
                            </h5>
                            <ul className="space-y-1">
                              {section.items.map((item, i) => (
                                <li key={i} className="flex gap-1.5 text-[10px] md:text-xs text-slate-600 leading-relaxed">
                                  <ChevronRight className="w-3 h-3 md:w-3.5 md:h-3.5 text-indigo-300 shrink-0 mt-0.5" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <Button 
                      variant="ghost" 
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="w-full h-8 md:h-10 rounded-lg text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold text-[10px] md:text-xs flex items-center justify-center gap-1.5 border border-indigo-100"
                    >
                      {isExpanded ? (
                        <>
                          Show Less <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          Click here to view Qualifications <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {jobDescription && (
            <div className="flex flex-col gap-3 md:gap-4 pt-1 md:pt-2 pb-1">
              <div className={cn(
                "flex items-start space-x-2 md:space-x-3 p-2 md:p-3 rounded-lg md:rounded-xl transition-all duration-300",
                hasRead ? "bg-indigo-50/50 border border-indigo-100" : "bg-slate-50 border border-transparent"
              )}>
                <Checkbox 
                  id="acknowledge" 
                  checked={hasRead} 
                  onCheckedChange={(checked) => setHasRead(checked === true)}
                  className="w-4 h-4 md:w-5 md:h-5 mt-0.5 rounded-sm md:rounded-md border-slate-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 transition-all"
                />
                <Label 
                  htmlFor="acknowledge" 
                  className="text-[10px] md:text-xs font-medium text-slate-700 cursor-pointer select-none leading-relaxed"
                >
                  I confirm that I have read and acknowledge the above job description and qualifications.
                </Label>
              </div>

              <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                <Button
                  variant="ghost"
                  onClick={handleClose}
                  className="w-full sm:w-auto h-9 md:h-12 px-4 md:px-6 text-[11px] md:text-sm font-bold rounded-lg md:rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all"
                >
                  Review Later
                </Button>
                <Button
                  onClick={handleAcknowledge}
                  disabled={!hasRead || isSubmitting}
                  className="w-full sm:w-auto h-9 md:h-12 px-6 md:px-8 text-[11px] md:text-sm font-bold rounded-lg md:rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all duration-300 disabled:opacity-40 disabled:grayscale shadow-md md:shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-1.5 md:mr-2 h-3.5 w-3.5 md:h-4 md:w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Acknowledge and Continue"
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingModal;