import { FaBullhorn, FaChartBar, FaTrash, FaEdit } from 'react-icons/fa';

function ExamCard({ exam, onPublish, onDelete, onViewSubmissions, onEdit }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="exam-card">
      <div className="exam-card-header">
        <h3>{exam.title}</h3>
        <span className={`badge ${exam.published ? 'status-published' : 'status-draft'}`}>
          {exam.published ? 'Published' : 'Draft'}
        </span>
      </div>

      {exam.description && (
        <p className="exam-description">{exam.description}</p>
      )}

      <div className="exam-card-meta">
        <span style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
          Questions: {exam.questions?.length || 0}
        </span>
        <span style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
          Created: {formatDate(exam.createdAt)}
        </span>
      </div>

      {exam.published && exam.roomCode && (
        <div className="room-code">
          Room Code: <strong>{exam.roomCode}</strong>
        </div>
      )}

      <div className="exam-card-actions">
        {!exam.published && (
          <>
            <button
              className="btn btn-secondary"
              onClick={() => onEdit(exam.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <FaEdit /> Modifier
            </button>
            <button 
              className="btn btn-primary"
              onClick={() => onPublish(exam.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <FaBullhorn /> Publier
            </button>
          </>
        )}
        
        {exam.published && (
          <button 
            className="btn btn-outline"
            onClick={() => onViewSubmissions(exam.id)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <FaChartBar /> View Submissions
          </button>
        )}
        
        <button 
          className="btn btn-destructive"
          onClick={() => onDelete(exam.id)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <FaTrash /> Delete
        </button>
      </div>
    </div>
  );
}

export default ExamCard;
