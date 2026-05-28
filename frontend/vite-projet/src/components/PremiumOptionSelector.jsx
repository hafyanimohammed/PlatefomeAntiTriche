import React from 'react';
import './PremiumOptionSelector.css';

const PremiumOptionSelector = ({ isOpen, onClose, title, options, currentValue, onSelect }) => {
  if (!isOpen) return null;

  return (
    <div className="premium-selector-overlay" onClick={onClose}>
      <div className="premium-selector-modal" onClick={e => e.stopPropagation()}>
        <div className="selector-header">
          <h3>{title}</h3>
          <p>Choisissez une option</p>
        </div>

        <div className="options-container">
          {options.map((option) => {
            const isSelected = option.value === currentValue;
            return (
              <div 
                key={option.value} 
                className={`option-card ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  onSelect(option.value);
                  onClose();
                }}
              >
                <div className="option-info">
                  <span className="option-label">{option.label}</span>
                  {option.description && <span className="option-desc">{option.description}</span>}
                </div>
                {isSelected && <div className="selection-indicator"></div>}
              </div>
            );
          })}
        </div>

        <div className="selector-actions">
          <button className="btn-close" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </div>
  );
};

export default PremiumOptionSelector;
