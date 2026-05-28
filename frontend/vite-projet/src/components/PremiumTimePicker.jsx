import React, { useEffect, useRef, useState, useCallback } from 'react';
import './PremiumTimePicker.css';

const Wheel = ({ options, value, onChange, label }) => {
  const scrollRef = useRef(null);
  const [localValue, setLocalValue] = useState(value);
  const ITEM_HEIGHT = 60;

  const paddedOptions = [null, null, ...options, null, null];

  useEffect(() => {
    const wheel = scrollRef.current;
    if (!wheel) return;
    const index = options.indexOf(value);
    wheel.scrollTop = index * ITEM_HEIGHT;
  }, [value, options]);

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const wheel = scrollRef.current;
    const index = Math.round(wheel.scrollTop / ITEM_HEIGHT);
    
    if (options[index] !== undefined && options[index] !== localValue) {
      setLocalValue(options[index]);
      onChange(options[index]);
    }
  }, [options, localValue, onChange]);

  return (
    <div className="time-wheel-container">
      <span className="wheel-label">{label}</span>
      <div className="time-wheel" ref={scrollRef} onScroll={handleScroll}>
        <div className="wheel-list">
          {paddedOptions.map((opt, i) => {
            const isSelected = opt === localValue;
            return (
              <div key={i} className={`wheel-item ${isSelected ? 'selected' : ''}`}>
                {opt !== null ? String(opt).padStart(2, '0') : ''}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

function PremiumTimePicker({ isOpen, onClose, initialTime, onConfirm }) {
  const [time, setTime] = useState(initialTime || { h: 0, m: 0, s: 0 });

  useEffect(() => {
    if (isOpen) {
      setTime(initialTime || { h: 0, m: 0, s: 0 });
    }
  }, [isOpen, initialTime]);

  if (!isOpen) return null;

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);
  const seconds = Array.from({ length: 60 }, (_, i) => i);

  return (
    <div className="premium-time-picker-overlay" onClick={onClose}>
      <div className="premium-time-picker-modal" onClick={e => e.stopPropagation()}>
        <div className="picker-header">
          <h3>Durée de l'examen</h3>
          <p>Sélectionnez le temps précis</p>
        </div>

        <div className="wheels-container">
          <div className="selection-overlay"></div>
          
          <Wheel 
            label="H"
            options={hours} 
            value={time.h} 
            onChange={(h) => setTime(prev => ({ ...prev, h }))} 
          />
          
          <div className="wheel-separator">:</div>
          
          <Wheel 
            label="M"
            options={minutes} 
            value={time.m} 
            onChange={(m) => setTime(prev => ({ ...prev, m }))} 
          />
          
          <div className="wheel-separator">:</div>
          
          <Wheel 
            label="S"
            options={seconds} 
            value={time.s} 
            onChange={(s) => setTime(prev => ({ ...prev, s }))} 
          />
        </div>

        <div className="picker-actions">
          <button className="btn-cancel" onClick={onClose}>Annuler</button>
          <button className="btn-confirm" onClick={() => { onConfirm(time); onClose(); }}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}

export default PremiumTimePicker;
