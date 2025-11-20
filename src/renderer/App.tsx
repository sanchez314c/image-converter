/**
 * Main App Component — Neo-Noir Glass Monitor
 *
 * Root component for the Image Converter application.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import './App.css';
import iconTitlebar from './assets/icon-titlebar.png';
import cameraIcon from './assets/camera-icon.png';
import { BackgroundRemovalOption } from './components/BackgroundRemovalOption';
import { useBackgroundRemoval } from './hooks/useBackgroundRemoval';
import { getFileCategory } from '@shared/types';

interface FileItem {
  /** Stable unique identifier — never use array index as key */
  id: string;
  path: string;
  name: string;
  type: string;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress?: number;
  outputPath?: string;
  error?: string;
}

/** Monotonically increasing counter for stable IDs */
let _nextFileId = 0;
function nextFileId(): string {
  return String(++_nextFileId);
}

function App() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [outputFormat, setOutputFormat] = useState<string>('png');
  const [isConverting, setIsConverting] = useState(false);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [appVersion, setAppVersion] = useState('1.0.0');
  const filesRef = useRef<FileItem[]>(files);

  // Background removal hook
  const {
    modelState,
    progress: modelProgress,
    error: modelError,
    preloadModel,
    removeBackground: processBackgroundRemoval,
    clearError: clearModelError,
  } = useBackgroundRemoval();

  // Fetch app version on mount
  useEffect(() => {
    if (window.electronAPI?.getAppVersion) {
      window.electronAPI.getAppVersion().then((v: string) => setAppVersion(v)).catch(() => {});
    }
  }, []);

  // Close about on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showAbout) setShowAbout(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [showAbout]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files).map(f => {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      return {
        id: nextFileId(),
        path: f.path,
        name: f.name,
        type: getFileCategory(ext),
        status: 'pending' as const,
      };
    });
    setFiles(prev => {
      const next = [...prev, ...droppedFiles];
      filesRef.current = next;
      return next;
    });
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileSelect = async () => {
    try {
      if (window.electronAPI?.selectFiles) {
        const selectedPaths = await window.electronAPI.selectFiles();
        if (selectedPaths && selectedPaths.length > 0) {
          const newFiles = selectedPaths.map((p: string) => {
            const name = p.split('/').pop() ?? p;
            const ext = name.split('.').pop()?.toLowerCase() ?? '';
            return {
              id: nextFileId(),
              path: p,
              name,
              type: getFileCategory(ext),
              status: 'pending' as const,
            };
          });
          setFiles(prev => {
            const next = [...prev, ...newFiles];
            filesRef.current = next;
            return next;
          });
        }
      }
    } catch (err) {
      console.error('Failed to select files:', err);
    }
  };

  const handleRemoveFile = (id: string) => {
    setFiles(prev => {
      const next = prev.filter(f => f.id !== id);
      filesRef.current = next;
      return next;
    });
  };

  const handleClearAll = () => {
    setFiles([]);
    filesRef.current = [];
  };

  const handleConvert = async () => {
    if (filesRef.current.length === 0 || isConverting) return;

    setIsConverting(true);

    const pendingIds = filesRef.current
      .filter(f => f.status !== 'completed')
      .map(f => f.id);

    for (const fileId of pendingIds) {
      const file = filesRef.current.find(f => f.id === fileId);
      if (!file || file.status === 'completed') continue;

      setFiles(prev => {
        const next = prev.map(f =>
          f.id === fileId ? { ...f, status: 'converting' as const, progress: 0 } : f
        );
        filesRef.current = next;
        return next;
      });

      try {
        if (removeBackground) {
          await handleBackgroundRemovalConversion(fileId);
        } else if (window.electronAPI?.convertFile) {
          const result = await window.electronAPI.convertFile(
            file.path,
            outputFormat,
            {}
          );

          setFiles(prev => {
            const next = prev.map(f =>
              f.id === fileId ? {
                ...f,
                status: 'completed' as const,
                progress: 100,
                outputPath: result?.outputPath,
              } : f
            );
            filesRef.current = next;
            return next;
          });
        } else {
          setFiles(prev => {
            const next = prev.map(f =>
              f.id === fileId ? {
                ...f,
                status: 'completed' as const,
                progress: 100,
                outputPath: file.path.replace(/\.[^.]+$/, `.${outputFormat}`),
              } : f
            );
            filesRef.current = next;
            return next;
          });
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Conversion failed';
        setFiles(prev => {
          const next = prev.map(f =>
            f.id === fileId ? {
              ...f,
              status: 'error' as const,
              error: message,
            } : f
          );
          filesRef.current = next;
          return next;
        });
      }
    }

    setIsConverting(false);
  };

  const handleBackgroundRemovalConversion = async (fileId: string) => {
    const file = filesRef.current.find(f => f.id === fileId);
    if (!file) throw new Error('File not found');

    setFiles(prev => {
      const next = prev.map(f => f.id === fileId ? { ...f, progress: 10 } : f);
      filesRef.current = next;
      return next;
    });

    const img = new Image();
    img.src = `file://${encodeURI(file.path)}`;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load image'));
    });

    setFiles(prev => {
      const next = prev.map(f => f.id === fileId ? { ...f, progress: 30 } : f);
      filesRef.current = next;
      return next;
    });

    const blob = await processBackgroundRemoval(img);

    setFiles(prev => {
      const next = prev.map(f => f.id === fileId ? { ...f, progress: 80 } : f);
      filesRef.current = next;
      return next;
    });

    const inputName = file.name.replace(/\.[^.]+$/, '');
    const defaultPath = `${inputName}_no_bg.png`;

    if (window.electronAPI?.saveBlobFile) {
      const result = await window.electronAPI.saveBlobFile(blob, defaultPath);

      if (result.success && result.outputPath) {
        setFiles(prev => {
          const next = prev.map(f =>
            f.id === fileId ? {
              ...f,
              status: 'completed' as const,
              progress: 100,
              outputPath: result.outputPath,
            } : f
          );
          filesRef.current = next;
          return next;
        });
      } else if (result.canceled) {
        setFiles(prev => {
          const next = prev.map(f =>
            f.id === fileId ? { ...f, status: 'pending' as const, progress: 0 } : f
          );
          filesRef.current = next;
          return next;
        });
      }
    } else {
      throw new Error('Save functionality not available');
    }
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const completedCount = files.filter(f => f.status === 'completed').length;

  const handleGithubClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = 'https://github.com/sanchez314c/image-converter';
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(url);
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="app-container">
      {/* ── Drag Handle ── */}
      <div className="drag-handle"></div>

      {/* ── Title Bar ── */}
      <div className="title-bar">
        <img src={iconTitlebar} className="title-bar-icon" alt="" draggable={false} />
        <span className="title-bar-name">Image Converter</span>
        <span className="title-bar-tagline">Convert images locally</span>
        <div className="title-bar-spacer"></div>

        <div className="title-bar-controls">
          <div className="title-bar-actions">
            <button
              className="title-bar-action"
              id="about-btn"
              title="About"
              onClick={() => setShowAbout(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="16" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12.01" y2="8"/>
              </svg>
            </button>
          </div>
          <div className="title-bar-window-controls">
            <button
              className="window-ctrl-btn"
              onClick={() => window.electronAPI?.windowMinimize?.()}
              title="Minimize"
            >&#x2500;</button>
            <button
              className="window-ctrl-btn"
              onClick={() => window.electronAPI?.windowMaximize?.()}
              title="Maximize"
            >&#x25A1;</button>
            <button
              className="window-ctrl-btn window-close-btn"
              onClick={() => window.electronAPI?.windowClose?.()}
              title="Close"
            >&#x2715;</button>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="app-body">
        <main className="main-content">

          {/* Drop Zone — Hero Card with ambient gradient */}
          <div
            className="drop-zone hero-card"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={handleFileSelect}
          >
            <div className="drop-zone-icon">
              <img src={cameraIcon} alt="Upload" className="drop-zone-icon-img" />
            </div>
            <p className="drop-zone-text">Drag and drop images here, or click to select</p>
            <span className="drop-zone-hint">Supports: PNG, JPG, WEBP, GIF, BMP</span>
          </div>

          {files.length > 0 && (
            <>
              {/* Background Removal Option */}
              <BackgroundRemovalOption
                enabled={removeBackground}
                onChange={(enabled) => {
                  setRemoveBackground(enabled);
                  if (enabled) setOutputFormat('png');
                }}
                modelState={modelState}
                progress={modelProgress}
                error={modelError}
                onPreload={preloadModel}
                onClearError={clearModelError}
              />

              {/* Conversion Controls */}
              <div className="conversion-controls card">
                <div className="format-selector">
                  <label htmlFor="format">Convert to:</label>
                  <select
                    id="format"
                    value={removeBackground ? 'png' : outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value)}
                    disabled={isConverting || removeBackground}
                    title={removeBackground ? 'Format locked to PNG for background removal' : ''}
                  >
                    <option value="png">PNG{removeBackground ? ' (Required)' : ''}</option>
                    <option value="jpg">JPG</option>
                    <option value="jpeg">JPEG</option>
                    <option value="webp">WebP</option>
                    <option value="gif">GIF</option>
                    <option value="bmp">BMP</option>
                    <option value="ico">ICO</option>
                  </select>
                </div>

                <div className="action-buttons">
                  <button
                    className="btn btn-primary"
                    onClick={handleConvert}
                    disabled={isConverting || pendingCount === 0}
                  >
                    {isConverting ? 'Converting...' : `Convert ${pendingCount} File${pendingCount !== 1 ? 's' : ''}`}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={handleClearAll}
                    disabled={isConverting}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* File List */}
              <div className="file-list">
                <div className="file-list-header">
                  <h2>Files ({files.length})</h2>
                  {completedCount > 0 && (
                    <span className="status-summary">{completedCount} of {files.length} completed</span>
                  )}
                </div>
                <ul>
                  {files.map((file) => (
                    <li key={file.id} className={`file-item file-${file.status}`}>
                      <div className="file-info">
                        <span className="file-name">{file.name}</span>
                        <span className="file-status">
                          {file.status === 'pending' && 'Pending'}
                          {file.status === 'converting' && 'Converting...'}
                          {file.status === 'completed' && 'Completed'}
                          {file.status === 'error' && (file.error || 'Error')}
                        </span>
                      </div>
                      {file.status !== 'converting' && (
                        <button
                          className="btn-remove"
                          onClick={() => handleRemoveFile(file.id)}
                          title="Remove file"
                        >
                          &#x2715;
                        </button>
                      )}
                      {file.status === 'converting' && file.progress !== undefined && (
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${file.progress}%` }}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </main>
      </div>

      {/* ── Status Bar ── */}
      <div className="status-bar">
        <div className="status-left">
          <div className="status-indicator"></div>
          <span>{isConverting ? 'Status: Converting' : 'Status: Ready'}</span>
          <span className="status-sep">|</span>
          <span>{files.length} file{files.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="status-right">
          <span className="app-version">v{appVersion}</span>
        </div>
      </div>

      {/* ── About Modal ── */}
      {showAbout && (
        <div
          className="about-overlay active"
          id="aboutOverlay"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAbout(false); }}
        >
          <div className="about-modal">
            <button className="about-close-btn" onClick={() => setShowAbout(false)}>&#x2715;</button>
            <img src={iconTitlebar} className="about-app-icon" alt="Image Converter" />
            <h2 className="about-app-name">Image Converter</h2>
            <div className="about-version">v{appVersion}</div>
            <div className="about-desc">A powerful, secure desktop app for converting images between formats locally.</div>
            <div className="about-license">MIT License | Jason Paul Michaels</div>
            <a className="about-github-badge" href="#" onClick={handleGithubClick}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
              </svg>
              GitHub
            </a>
            <div className="about-email">software@jasonpaulmichaels.co</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
