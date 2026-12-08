import React from 'react';
import { formatDate } from '../utils/api.js';

const STATUS_COLORS = {
  booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: 'grey'
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const badgeColor = STATUS_COLORS[status] || 'grey';
  return (
    <article className="appointment-card">
      <div className="appointment-card-top"><span className="appointment-number">{appointmentNo}</span><span className={`status-pill ${badgeColor}`}>{status}</span></div>
      <h3>{doctorName || 'Clinic doctor'}</h3>
      <div className="appointment-details">
        <div><span className="detail-label">DATE</span><strong>{formatDate(date)}</strong></div>
        <div><span className="detail-label">TIME</span><strong>{timeSlot}</strong></div>
        <div><span className="detail-label">VISIT</span><strong>{visitType === 'video' ? 'Video visit' : 'In-person'}</strong></div>
        <div><span className="detail-label">FEE</span><strong>₹{fee}</strong></div>
      </div>
      <div className="card-actions">
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        {status === 'booked' && <button className="button button-cancel" onClick={() => onCancel?.(appointmentNo)}>Cancel</button>}
      </div>
    </article>
  );
}
