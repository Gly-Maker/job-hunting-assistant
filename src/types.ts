// ===== Preferences =====
export interface JobPreferences {
  cities: string[];
  salaryRange: string;
  targetRoles: string[];
  workMode: string;
}

// ===== Resume =====
export interface ResumeSource {
  rawText: string;
  extraExperience: string;
  fullResume: string;
  updatedAt: string;
}

export interface ResumeVersion {
  id: string;
  name: string;
  jdTitle: string;
  jdSource: string;
  content: string;
  changes: string;
  templateId: string;
  createdAt: string;
}

// ===== Resume Structured =====
export interface ResumeStructured {
  personal: {
    name: string;
    phone: string;
    email: string;
    city: string;
    age: string;
  };
  education: Array<{
    school: string;
    degree: string;
    major: string;
    start: string;
    end: string;
    description: string;
  }>;
  experience: Array<{
    company: string;
    role: string;
    start: string;
    end: string;
    description: string;
  }>;
  projects: Array<{
    name: string;
    role: string;
    description: string;
  }>;
  skills: string[];
}

// ===== Resume Template =====
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  layout: 'single' | 'twoColumn' | 'split';
}

// ===== Translation =====
export type TranslationType = 'fullPage' | 'interpret' | 'bidirectional';

export interface TranslationRecord {
  id: string;
  type: TranslationType;
  source: string;
  result: string;
  createdAt: string;
}

// ===== Communication =====
export interface Phrase {
  category: string;
  text: string;
}

export interface ChatRecord {
  role: 'hr';
  content: string;
  reply: string;
  createdAt: string;
}

// ===== Token Usage =====
export interface TokenUsage {
  today: number;
  total: number;
  date: string;
}

// ===== App Storage =====
export interface AppStorage {
  apiKey: string;
  preferences: JobPreferences;
  autoInterpretDomains: string[];
  autoInterpretEnabled: boolean;
  privacyConfirmed: boolean;
  resumeSource: ResumeSource | null;
  resumeStructured: ResumeStructured | null;
  resumeVersions: ResumeVersion[];
  selectedTemplateId: string;
  translationHistory: TranslationRecord[];
  phraseLibrary: Phrase[];
  chatHistory: ChatRecord[];
  tokenUsage: TokenUsage;
}

export const DEFAULT_STORAGE: AppStorage = {
  apiKey: '',
  preferences: { cities: [], salaryRange: '', targetRoles: [], workMode: '' },
  autoInterpretDomains: ['zhipin.com', 'zhaopin.com', '51job.com', 'yingjiesheng.com', 'lagou.com', 'liepin.com'],
  autoInterpretEnabled: true,
  privacyConfirmed: false,
  resumeSource: null,
  resumeStructured: null,
  resumeVersions: [],
  selectedTemplateId: 'single1',
  translationHistory: [],
  phraseLibrary: [
    { category: '打招呼', text: '您好，看到贵司的招聘信息，我对这个岗位很感兴趣，希望能和您详细沟通。' },
    { category: '要薪资', text: '感谢您的关注。关于薪资，根据我的经验和对岗位的理解，我期望的范围是___，当然也愿意根据具体情况沟通。' },
    { category: '约面试', text: '好的，这个时间我可以。请问是线上还是线下？我需要提前准备什么吗？' },
    { category: '问福利', text: '想了解一下公司的福利待遇，比如五险一金的缴纳比例、年假制度等，方便告知吗？' },
    { category: '拒绝', text: '感谢您的时间和关注。经过慎重考虑，这个岗位的方向和我的规划有些出入，希望以后有机会再合作。祝贵司招聘顺利。' },
  ],
  chatHistory: [],
  tokenUsage: { today: 0, total: 0, date: '' },
};

// ===== Messages =====
export type ContentMessage =
  | { type: 'GET_PAGE_TEXT' }
  | { type: 'PAGE_TEXT_RESULT'; text: string; url: string }
  | { type: 'SELECTION_CHANGED'; text: string; url: string }
  | { type: 'REPLACE_PAGE_TEXT'; translated: string };

export type SidePanelMessage =
  | { type: 'API_CALL'; payload: { prompt: string; systemPrompt?: string } }
  | { type: 'GET_STORAGE'; key: string }
  | { type: 'SET_STORAGE'; key: string; value: unknown }
  | { type: 'REQUEST_PAGE_TEXT' }
  | { type: 'REQUEST_REPLACE_PAGE'; text: string };

export type ApiResponse =
  | { type: 'API_RESULT'; data: string; tokens?: number }
  | { type: 'API_ERROR'; error: string };
