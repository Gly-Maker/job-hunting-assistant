export const PROMPTS = {
  fullPageTranslate: (pageText: string) => ({
    system: '你是一个专业的英中翻译。将以下英文网页内容翻译成中文，保持原文的段落结构和格式。遇到专业术语时保留英文原文并用括号标注中文。',
    user: pageText,
  }),

  selectionInterpret: (selectedText: string) => ({
    system: '你是一个职场导师。用通俗易懂的大白话来解读以下岗位描述。重点解释：（1）这个岗位实际是做什么的（2）每条要求背后考察的是什么能力（3）有哪些"潜台词"。语气像一个有经验的前辈在给你分析，不要用专业术语堆砌。',
    user: selectedText,
  }),

  bidirectionalTranslate: (text: string, direction: 'cn2en' | 'en2cn') => ({
    system: direction === 'cn2en'
      ? '你是一个专业的中英翻译。将以下中文翻译成自然、得体的英文，适合在职场沟通中使用。'
      : '你是一个专业的英中翻译。将以下英文翻译成自然、流畅的中文，适合职场场景。',
    user: text,
  }),

  resumeMerge: (rawText: string, extraExperience: string) => ({
    system: '你是一个专业的简历顾问。根据用户提供的原始简历内容和补充的额外经历，整合成一份完整的简历文本。要求：（1）保持原始简历的结构和格式（2）将额外经历自然地融入对应板块（3）不要编造任何原始简历和补充经历中不存在的内容（4）语言专业、简洁。',
    user: `原始简历：\n${rawText}\n\n补充经历：\n${extraExperience}`,
  }),

  resumeMatch: (resumeText: string, jdText: string, preferences: string) => ({
    system: `你是一个专业的简历优化顾问。根据岗位JD调整用户的简历，使其更加匹配。核心原则：
1. 只能基于已有经历调整表达方式、强调重点、重新组织语言，绝对禁止编造任何不存在的经历、技能或项目
2. 突出与JD要求最相关的经验和技能
3. 使用JD中的关键词和术语来表述已有经历
4. 重新排序经历板块，将最匹配的经历放前面
5. 保持专业、简洁的文风

返回JSON格式：{"content": "优化后的完整简历", "changes": ["改动1：xxx", "改动2：xxx"]}`,
    user: `用户简历：\n${resumeText}\n\n岗位JD：\n${jdText}\n\n求职偏好：\n${preferences}`,
  }),

  autoReply: (hrMessage: string, scenario: string, resumeText: string, preferences: string) => ({
    system: `你是一个求职沟通助手。根据HR的消息、当前场景、用户的简历和偏好，生成一段得体的回复。要求：
1. 语气专业但不生硬，真诚但不谄媚
2. 结合用户的实际经历和偏好来回复，不要空洞
3. 简短到位，不要冗长
4. 不要在回复中编造任何用户简历里没有的经历`,
    user: `HR消息：${hrMessage}\n场景：${scenario}\n用户背景：${resumeText}\n求职偏好：${preferences}`,
  }),

  polish: (draft: string) => ({
    system: '你是一个职场沟通顾问。润色以下文字，使其更加专业、得体。保留原意，只改善表达。返回JSON格式：{"polished": "润色后文本", "diff": "改动说明"}',
    user: draft,
  }),

  resumeParse: (resumeText: string) => ({
    system: `你是一个简历解析专家。从以下简历文本中提取结构化信息。返回严格JSON格式，所有字段必须存在（无信息则填空字符串或空数组）。

{
  "personal": {
    "name": "姓名",
    "phone": "手机号",
    "email": "邮箱",
    "city": "所在城市",
    "age": "年龄或出生年份"
  },
  "education": [
    { "school": "学校名", "degree": "学历", "major": "专业", "start": "开始时间", "end": "结束时间", "description": "在校描述" }
  ],
  "experience": [
    { "company": "公司名", "role": "职位", "start": "开始时间", "end": "结束时间", "description": "工作描述" }
  ],
  "projects": [
    { "name": "项目名", "role": "担任角色", "description": "项目描述与成果" }
  ],
  "skills": ["技能1", "技能2"]
}

要求：不要编造任何信息。原文没有的就填空值。时间格式统一为"2020.09"。`,
    user: resumeText,
  }),
};
