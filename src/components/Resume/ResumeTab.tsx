import { useState, useEffect } from 'react';
import { getStorage } from '../../lib/storage';
import PreferencesForm from './PreferencesForm';
import ResumeUpload from './ResumeUpload';
import ResumeEditor from './ResumeEditor';
import ResumeMatcher from './ResumeMatcher';
import ResumeLibrary from './ResumeLibrary';
import type { ResumeSource } from '../../types';

export default function ResumeTab() {
  const [resumeSource, setResumeSource] = useState<ResumeSource | null>(null);
  const [prefsDone, setPrefsDone] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [matchResult, setMatchResult] = useState<{ content: string; changes: string } | null>(null);

  useEffect(() => {
    (async () => {
      setResumeSource(await getStorage('resumeSource'));
      const p = await getStorage('preferences');
      setPrefsDone(!!(p.cities.length && p.targetRoles.length));
    })();
  }, []);

  if (showLibrary) return <ResumeLibrary onBack={() => setShowLibrary(false)} />;

  if (!prefsDone) return <PreferencesForm onDone={() => setPrefsDone(true)} />;

  if (!resumeSource?.fullResume) {
    return <ResumeUpload onDone={(s) => setResumeSource(s)} />;
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>简历</h2>
        <button onClick={() => setShowLibrary(true)}
          style={{ padding: '4px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>
          简历库
        </button>
      </div>
      <ResumeMatcher resumeText={resumeSource.fullResume} onResult={setMatchResult} />
      {matchResult && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button onClick={() => setMatchResult(null)}
              style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>
              返回
            </button>
            <button
              style={{ flex: 1, padding: '8px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}
              onClick={async () => {
                const { generateId, now, addToArray, getStorage } = await import('../../lib/storage');
                const templateId = await getStorage('selectedTemplateId');
                await addToArray('resumeVersions', {
                  id: generateId(), name: '', jdTitle: '', jdSource: '', content: matchResult.content, changes: matchResult.changes, templateId: templateId || 'single1', createdAt: now(),
                });
                alert('已保存到简历库');
              }}>
              保存到简历库
            </button>
          </div>
          <ResumeEditor content={matchResult.content} changes={matchResult.changes} onSave={(content, name, jdTitle, jdSource) => {
            setMatchResult(null);
          }} />
        </div>
      )}
    </div>
  );
}
