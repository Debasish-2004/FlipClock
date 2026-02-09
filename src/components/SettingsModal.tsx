import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { X } from 'lucide-react';
import './SettingsModal.css';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const COMMON_TIMEZONES = [
    "Asia/Kolkata",
    "UTC",
    "America/New_York",
    "America/Los_Angeles",
    "Europe/London",
    "Asia/Tokyo",
    "Australia/Sydney"
];

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { dayStart, timeZone, updateSettings } = useSettings();
    const [localDayStart, setLocalDayStart] = useState(dayStart);
    const [localTimeZone, setLocalTimeZone] = useState(timeZone);

    if (!isOpen) return null;

    const handleSave = () => {
        updateSettings({ dayStart: localDayStart, timeZone: localTimeZone });
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Settings</h2>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <div className="modal-body">
                    <div className="setting-group">
                        <label>My day starts at:</label>
                        <input
                            type="time"
                            value={localDayStart}
                            onChange={(e) => setLocalDayStart(e.target.value)}
                        />
                        <p className="setting-hint">Your "Study Day" will run from this time until the next day.</p>
                    </div>

                    <div className="setting-group">
                        <label>Time Zone:</label>
                        <select
                            value={localTimeZone}
                            onChange={(e) => setLocalTimeZone(e.target.value)}
                        >
                            {COMMON_TIMEZONES.map(tz => (
                                <option key={tz} value={tz}>{tz}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="save-btn" onClick={handleSave}>Save Changes</button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
