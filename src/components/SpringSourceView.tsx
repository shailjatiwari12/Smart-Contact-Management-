import { useEffect, useState } from 'react';
import { Download, Copy, Check, FileCode2, FolderTree, BookOpen, ArrowLeft } from 'lucide-react';
import { fetchSpringProjectFile, fetchSpringProjectFiles } from '../api';

interface SpringSourceViewProps {
  showBackButton?: boolean;
  onBack?: () => void;
}

const PACKAGE_GUIDE: { pkg: string; classes: string; purpose: string }[] = [
  {
    pkg: 'com.scm',
    classes: 'SCMApplication.java',
    purpose: 'Spring Boot entry point that scans com.scm components and launches embedded Tomcat.',
  },
  {
    pkg: 'com.scm.config',
    classes: 'SecurityConfig.java',
    purpose: 'Configures BCrypt password hashing, form login, CSRF protection, logout, and session fixation defense.',
  },
  {
    pkg: 'com.scm.entities',
    classes: 'User.java, Contact.java, Providers.java',
    purpose: 'JPA entities mapped to MySQL tables. User implements Spring Security UserDetails.',
  },
  {
    pkg: 'com.scm.forms',
    classes: 'UserForm.java, ContactForm.java, ContactSearchForm.java',
    purpose: 'Form-backing DTOs enforcing Jakarta Bean Validation (@NotBlank, @Email, @Pattern, @Size).',
  },
  {
    pkg: 'com.scm.repositories',
    classes: 'UserRepository.java, ContactRepository.java',
    purpose: 'Spring Data JPA interfaces providing user-scoped CRUD, pagination, counts, and name/email search.',
  },
  {
    pkg: 'com.scm.services',
    classes: 'UserService, ContactService, SecurityCustomUserDetailService + impl/',
    purpose: 'Business logic layer enforcing ownership checks, duplicate email prevention, and BCrypt encoding.',
  },
  {
    pkg: 'com.scm.helpers',
    classes: 'Helper, Message, MessageType, SessionHelper, ResourceNotFoundException, GlobalExceptionHandler',
    purpose: 'Shared constants, Thymeleaf flash messages, session cleanup, and centralized error handling.',
  },
  {
    pkg: 'com.scm.controllers',
    classes: 'PageController, UserController, ContactController',
    purpose: 'Spring MVC controllers serving Thymeleaf views for auth, dashboard, contact CRUD, and search.',
  },
];

function friendlyLabel(filePath: string): string {
  const parts = filePath.split('/');
  return parts[parts.length - 1] || filePath;
}

export function SpringSourceView({ showBackButton, onBack }: SpringSourceViewProps) {
  const [tab, setTab] = useState<'code' | 'architecture' | 'setup'>('code');
  const [files, setFiles] = useState<string[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingFile, setLoadingFile] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    fetchSpringProjectFiles()
      .then((res) => {
        if (!active) return;
        setFiles(res.files);
        const defaultFile =
          res.files.find((f) => f.endsWith('SCMApplication.java')) || res.files[0] || '';
        setSelectedPath(defaultFile);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load project files.');
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedPath) return;
    let active = true;
    setLoadingFile(true);
    fetchSpringProjectFile(selectedPath)
      .then((res) => {
        if (active) setFileContent(res.content);
      })
      .catch((err) => {
        if (active) setFileContent(`// Error loading file: ${err instanceof Error ? err.message : 'Unknown error'}`);
      })
      .finally(() => {
        if (active) setLoadingFile(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPath]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fileContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked by browser policy
    }
  }

  return (
    <div className="space-y-6">
      {showBackButton && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Sign In</span>
        </button>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Spring Boot Project (com.scm)
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Complete Java 17, Spring MVC, Thymeleaf, Tailwind CSS, MySQL, JPA, and Spring Security source code.
          </p>
        </div>

        <a
          href="/api/project/download"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download Maven ZIP</span>
        </a>
      </div>

      {/* Section Tabs */}
      <div className="inline-flex items-center p-1 bg-black/40 border border-white/10 rounded-lg">
        <button
          type="button"
          onClick={() => setTab('code')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-md whitespace-nowrap cursor-pointer ${
            tab === 'code' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileCode2 className="w-4 h-4" />
          <span>Source Files</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('architecture')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-md whitespace-nowrap cursor-pointer ${
            tab === 'architecture' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          <span>Package Guide</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('setup')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-md whitespace-nowrap cursor-pointer ${
            tab === 'setup' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Run Instructions</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {tab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 scm-surface border border-white/10 rounded-xl overflow-hidden min-h-[540px]">
          <div className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-white/10 max-h-[320px] lg:max-h-[680px] overflow-y-auto p-3 space-y-0.5 bg-black/25">
            {loadingList ? (
              <div className="p-4 text-sm text-slate-400">Loading project tree...</div>
            ) : (
              files.map((filePath) => {
                const isSelected = filePath === selectedPath;
                return (
                  <button
                    key={filePath}
                    type="button"
                    onClick={() => setSelectedPath(filePath)}
                    title={filePath}
                    className={`w-full text-left rounded-md px-3 py-2 text-xs font-mono cursor-pointer ${
                      isSelected
                        ? 'bg-blue-500/20 text-blue-200 font-semibold ring-1 ring-inset ring-blue-400/30'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <div className="truncate">{friendlyLabel(filePath)}</div>
                    <div className="text-[11px] font-sans text-slate-500 truncate mt-0.5">
                      {filePath}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-8 xl:col-span-9 flex flex-col min-w-0">
            <div className="px-4 py-3 border-b border-white/10 bg-black/40 flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-slate-300 truncate">{selectedPath || 'Select a file'}</span>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!fileContent}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.12] shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="flex-1 bg-[#04070d] text-slate-100 p-4 overflow-auto max-h-[620px]">
              {loadingFile ? (
                <p className="text-xs text-slate-400 font-mono">Loading file...</p>
              ) : (
                <pre className="text-xs leading-relaxed font-mono whitespace-pre">
                  <code>{fileContent}</code>
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'architecture' && (
        <div className="scm-surface border border-white/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-base font-semibold text-white">Package &amp; Class Responsibilities</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/30 text-xs font-medium text-slate-400 border-b border-white/10">
                <tr>
                  <th className="px-6 py-3">Package</th>
                  <th className="px-6 py-3">Classes</th>
                  <th className="px-6 py-3">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PACKAGE_GUIDE.map((item) => (
                  <tr key={item.pkg}>
                    <td className="px-6 py-4 font-mono text-xs text-blue-300 whitespace-nowrap">
                      {item.pkg}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-200">{item.classes}</td>
                    <td className="px-6 py-4 text-slate-400">{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="scm-surface border border-white/10 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">1. Configure MySQL</h2>
            <p className="text-sm text-slate-400">
              Install MySQL 8.x and create the database. Spring Data JPA creates tables automatically on first startup.
            </p>
            <pre className="rounded-lg bg-[#04070d] border border-white/10 text-slate-100 p-4 text-xs font-mono overflow-x-auto">
{`CREATE DATABASE scm_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;`}
            </pre>
            <p className="text-sm text-slate-400">Set your database credentials in environment variables:</p>
            <pre className="rounded-lg bg-[#04070d] border border-white/10 text-slate-100 p-4 text-xs font-mono overflow-x-auto">
{`export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"`}
            </pre>
          </div>

          <div className="scm-surface border border-white/10 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">2. Run in IntelliJ IDEA or VS Code</h2>
            <div className="space-y-3 text-sm text-slate-400">
              <p>
                <strong className="font-semibold text-white">IntelliJ IDEA:</strong> Open the unzipped{' '}
                <code className="font-mono text-xs bg-white/10 text-slate-200 px-1.5 py-0.5 rounded">smart-contact-manager</code>{' '}
                folder, verify JDK 17, reload Maven, add <code className="font-mono text-xs bg-white/10 text-slate-200 px-1.5 py-0.5 rounded">DB_USERNAME</code> and{' '}
                <code className="font-mono text-xs bg-white/10 text-slate-200 px-1.5 py-0.5 rounded">DB_PASSWORD</code> to your run configuration, and run{' '}
                <code className="font-mono text-xs bg-white/10 text-slate-200 px-1.5 py-0.5 rounded">SCMApplication.java</code>.
              </p>
              <p>
                <strong className="font-semibold text-white">VS Code:</strong> Install the Extension Pack for Java and Spring Boot Extension Pack, open the folder, and run:
              </p>
            </div>
            <pre className="rounded-lg bg-[#04070d] border border-white/10 text-slate-100 p-4 text-xs font-mono overflow-x-auto">
{`mvn spring-boot:run`}
            </pre>
            <p className="text-sm text-slate-400">
              Open <code className="font-mono text-xs bg-white/10 text-slate-200 px-1.5 py-0.5 rounded">http://localhost:8080</code> once Tomcat starts.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
