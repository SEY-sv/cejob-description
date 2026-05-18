"use client";

export interface Employee {
  id: string;
  name: string;
  jobTitle: string;
  department: string;
}

export interface JobDescription {
  id: string;
  version: string;
  title: string;
  content: string;
  sections: { title: string; items: string[] }[];
}

export interface Acknowledgment {
  employeeId: string;
  jobDescriptionId: string;
  version: string;
  acknowledgedAt: string;
}

export interface SupportContact {
  role: string;
  name: string;
  email: string;
  phone: string;
}

// Scenario state for testing
let currentScenario = "default";
let mockAcknowledgmentStore: Acknowledgment[] = [];

const MOCK_EMPLOYEE: Employee = {
  id: "emp_cenomi_001",
  name: "Sarah Al-Saud",
  jobTitle: "Senior Operations Manager",
  department: "Retail Excellence",
};

const MOCK_CONTACTS: SupportContact[] = [
  {
    role: "HR Representative",
    name: "Ahmed Al-Farsi",
    email: "ahmed.hr@cenomi.com",
    phone: "+966 50 123 4567"
  },
  {
    role: "Line Manager",
    name: "Khalid Mansour",
    email: "khalid.m@cenomi.com",
    phone: "+966 55 987 6543"
  }
];

const LONG_JD: JobDescription = {
  id: "jd_ops_001",
  version: "2.1.0",
  title: "Senior Operations Manager",
  content: "As a Senior Operations Manager at Cenomi Centers, you will lead our retail excellence initiatives across the region, driving operational efficiency and superior customer experiences.",
  sections: [
    {
      title: "Core Responsibilities",
      items: [
        "Develop and implement operational strategies to enhance store performance.",
        "Lead cross-functional teams to deliver seamless customer experiences.",
        "Analyze retail metrics and provide actionable insights to executive leadership.",
        "Oversee regional budgets and resource allocation for maximum efficiency.",
        "Mentor and develop high-potential talent within the operations department."
      ]
    },
    {
      title: "Strategic Leadership",
      items: [
        "Drive the digital transformation of in-store operations.",
        "Establish best-in-class standards for retail compliance and safety.",
        "Collaborate with the supply chain team to optimize inventory turnover."
      ]
    },
    {
      title: "Requirements & Qualifications",
      items: [
        "Minimum 8 years of experience in retail operations management.",
        "Proven track record of managing large-scale retail environments.",
        "Strong analytical skills and proficiency in retail ERP systems.",
        "Excellent communication skills in both English and Arabic."
      ]
    }
  ]
};

const NEW_VERSION_JD: JobDescription = {
  ...LONG_JD,
  version: "3.0.0",
  title: "Senior Operations Manager (Updated)",
};

export const onboardingService = {
  getScenario: () => currentScenario,
  
  setScenario: (scenario: string) => {
    console.log(`[OnboardingService] Switching to scenario: ${scenario}`);
    currentScenario = scenario;
    
    if (scenario === "reset" || scenario === "default" || scenario === "long_jd" || scenario === "missing_jd" || scenario === "save_failure") {
      mockAcknowledgmentStore = [];
    }
    
    if (scenario === "already_acknowledged") {
      mockAcknowledgmentStore = [{
        employeeId: MOCK_EMPLOYEE.id,
        jobDescriptionId: LONG_JD.id,
        version: LONG_JD.version,
        acknowledgedAt: new Date().toISOString()
      }];
    }

    if (scenario === "new_version") {
      mockAcknowledgmentStore = [{
        employeeId: MOCK_EMPLOYEE.id,
        jobDescriptionId: LONG_JD.id,
        version: LONG_JD.version,
        acknowledgedAt: "2023-01-01T00:00:00Z"
      }];
    }
  },

  getCurrentEmployee: async (): Promise<Employee> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return MOCK_EMPLOYEE;
  },

  getLatestJobDescription: async (employeeId: string): Promise<JobDescription | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (currentScenario === "missing_jd") return null;
    if (currentScenario === "new_version") return NEW_VERSION_JD;
    return LONG_JD;
  },

  getSupportContacts: async (): Promise<SupportContact[]> => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return MOCK_CONTACTS;
  },

  checkAcknowledgmentStatus: async (
    employeeId: string,
    jobDescriptionId: string,
    version: string
  ): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return mockAcknowledgmentStore.some(
      (ack) =>
        ack.employeeId === employeeId &&
        ack.jobDescriptionId === jobDescriptionId &&
        ack.version === version
    );
  },

  saveAcknowledgment: async (acknowledgment: Acknowledgment): Promise<void> => {
    await new Promise((resolve, reject) => {
      setTimeout(() => {
        if (currentScenario === "save_failure") {
          reject(new Error("System error: Unable to securely sign the document. Please contact IT support."));
        } else {
          mockAcknowledgmentStore.push(acknowledgment);
          resolve(undefined);
        }
      }, 800);
    });
  },
};