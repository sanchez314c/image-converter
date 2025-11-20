/**
 * Background Removal Option Component
 *
 * Checkbox component for enabling AI-powered background removal with model loading status.
 */

import { useEffect } from 'react';
import './BackgroundRemovalOption.css';

interface BackgroundRemovalOptionProps {
  /** Whether background removal is enabled */
  enabled: boolean;
  /** Callback when enabled state changes */
  onChange: (enabled: boolean) => void;
  /** Model loading state */
  modelState: 'not-loaded' | 'loading' | 'ready' | 'error';
  /** Download progress (0-100) */
  progress: number;
  /** Error message if any */
  error: string | null;
  /** Callback to preload models */
  onPreload: () => void;
  /** Callback to clear errors */
  onClearError?: () => void;
}

/**
 * Background removal checkbox with status indicator
 */
export function BackgroundRemovalOption({
  enabled,
  onChange,
  modelState,
  progress,
  error,
  onPreload,
  onClearError,
}: BackgroundRemovalOptionProps) {
  // Auto-preload models when checkbox is enabled
  useEffect(() => {
    if (enabled && modelState === 'not-loaded') {
      onPreload();
    }
  }, [enabled, modelState, onPreload]);

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isEnabled = e.target.checked;
    onChange(isEnabled);

    // Clear error when disabling
    if (!isEnabled && error && onClearError) {
      onClearError();
    }
  };

  const getStatusText = (): string => {
    if (error) return 'Error loading models';

    switch (modelState) {
      case 'not-loaded':
        return 'Models will download on first use (~80MB)';
      case 'loading':
        return `Downloading models... ${progress}%`;
      case 'ready':
        return 'Ready - Models loaded';
      default:
        return '';
    }
  };

  const getStatusIcon = (): string => {
    if (error) return '⚠️';

    switch (modelState) {
      case 'loading':
        return '⏳';
      case 'ready':
        return '✅';
      case 'not-loaded':
        return '💾';
      default:
        return '';
    }
  };

  return (
    <div className="background-removal-option">
      <div className="option-header">
        <label className="option-label">
          <input
            type="checkbox"
            checked={enabled}
            onChange={handleCheckboxChange}
            className="option-checkbox"
            disabled={modelState === 'loading'}
          />
          <span className="option-text">
            <span className="option-title">Remove Background (AI-Powered)</span>
            <span className="ai-badge">AI</span>
          </span>
        </label>
      </div>

      {enabled && (
        <div className="option-details">
          <div className="status-row">
            <span className="status-icon">{getStatusIcon()}</span>
            <span className="status-text">{getStatusText()}</span>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">❌</span>
              <span className="error-text">{error}</span>
              {onClearError && (
                <button
                  className="error-retry-btn"
                  onClick={() => {
                    onClearError();
                    onPreload();
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {modelState === 'loading' && (
            <div className="progress-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="progress-text">{progress}%</span>
            </div>
          )}

          <div className="info-text">
            <span className="info-icon">ℹ️</span>
            <span>Output will be saved as PNG with transparent background</span>
          </div>

          {modelState === 'ready' && (
            <div className="ready-indicator">
              <span className="ready-pulse"></span>
              <span className="ready-text">Processing available</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default BackgroundRemovalOption;
