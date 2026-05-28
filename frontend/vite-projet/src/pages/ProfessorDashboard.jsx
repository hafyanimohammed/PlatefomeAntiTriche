import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllExams, publishExam, deleteExam, getSubmissions, getStudentInfractions, getAllExamInfractions } from '../api/examApi';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useToast } from '../components/ToastProvider';
import ExamCard from '../components/ExamCard';
import Modal from '../components/Modal';
import { FaFilePdf, FaFileAlt } from 'react-icons/fa';

function ProfessorDashboard() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsModal, setSubmissionsModal] = useState({ isOpen: false, examId: null, examTitle: '' });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, examId: null, examTitle: '' });
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const data = await getAllExams();
      setExams(data);
      setError(null);
    } catch (err) {
      setError('Failed to load exams');
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (examId) => {
    navigate(`/professor/edit/${examId}`);
  };

  const handlePublish = async (examId) => {
    try {
      await publishExam(examId);
      toast.success('Exam published successfully!');
      fetchExams();
    } catch (err) {
      toast.error('Failed to publish exam: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (examId) => {
    const exam = exams.find(e => e.id === examId);
    setDeleteModal({ isOpen: true, examId, examTitle: exam?.title || 'this exam' });
  };

  const confirmDelete = async () => {
    try {
      await deleteExam(deleteModal.examId);
      toast.success('Exam deleted successfully');
      fetchExams();
    } catch (err) {
      toast.error('Failed to delete exam');
    } finally {
      setDeleteModal({ isOpen: false, examId: null, examTitle: '' });
    }
  };

  const handleViewSubmissions = async (examId) => {
    const exam = exams.find(e => e.id === examId);
    try {
      const submissionsData = await getSubmissions(examId);
      setSubmissions(submissionsData);
      setSubmissionsModal({ isOpen: true, examId, examTitle: exam?.title || 'Exam' });
    } catch (err) {
      toast.error('Failed to load submissions');
    }
  };

  const handleDownloadReport = async (submission) => {
    try {
      const exam = exams.find(e => e.id === submissionsModal.examId);
      const infractions = await getStudentInfractions(exam.roomCode, submission.studentName);
      
      let reportContent = `Rapport d'Examen pour : ${submission.studentName}\r\n`;
      reportContent += `Examen : ${exam.title}\r\n`;
      reportContent += `Note Finale : ${submission.score}\r\n`;
      reportContent += `Date de soumission : ${new Date(submission.submittedAt).toLocaleString()}\r\n`;
      reportContent += `\r\n--- Journal d'Activité (Anti-Triche) ---\r\n\r\n`;
      
      if (infractions.length === 0) {
          reportContent += "Aucune activité irrégulière détectée.\r\n";
      } else {
          infractions.forEach(inf => {
              reportContent += `[${new Date(inf.timestamp).toLocaleTimeString()}] INFRACTION DÉTECTÉE : ${inf.infractionType}\r\n`;
          });
      }

      const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rapport_Triche_${submission.studentName.replace(/\s+/g, '_')}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Failed to generate report');
      console.error(err);
    }
  };

  const handleDownloadGlobalPDF = async () => {
    try {
      const exam = exams.find(e => e.id === submissionsModal.examId);
      if (!exam) return;

      const allInfractions = await getAllExamInfractions(exam.roomCode);
      
      const doc = new jsPDF();
      
      // Document Title
      doc.setFontSize(20);
      doc.text("Rapport Global Anti-Triche", 14, 22);
      
      doc.setFontSize(12);
      doc.text(`Examen : ${exam.title}`, 14, 32);
      doc.text(`Code Salle : ${exam.roomCode}`, 14, 38);
      doc.text(`Date : ${new Date().toLocaleDateString()}`, 14, 44);

      let currentY = 55;

      if (submissions.length === 0) {
        doc.text("Aucune soumission pour cet examen.", 14, currentY);
      }

      submissions.forEach((submission, index) => {
        // Check if we need a new page for this student
        if (currentY > 250) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text(`Étudiant : ${submission.studentName}`, 14, currentY);
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.text(`Note Finale : ${submission.score}`, 14, currentY + 6);
        doc.text(`Soumis le : ${new Date(submission.submittedAt).toLocaleString()}`, 14, currentY + 12);
        
        currentY += 18;

        const studentInfractions = allInfractions.filter(inf => inf.studentName === submission.studentName);

        if (studentInfractions.length === 0) {
          doc.setFont(undefined, 'italic');
          doc.text("Aucune infraction détectée.", 14, currentY);
          currentY += 15;
        } else {
          const tableData = studentInfractions.map(inf => [
            new Date(inf.timestamp).toLocaleTimeString(),
            inf.infractionType
          ]);

          autoTable(doc, {
            startY: currentY,
            head: [['Heure', 'Type d\'Infraction']],
            body: tableData,
            theme: 'striped',
            styles: { fontSize: 10 },
            headStyles: { fillColor: [220, 53, 69] }, // Red header for infractions
            margin: { left: 14 }
          });
          
          currentY = doc.lastAutoTable.finalY + 15;
        }
      });

      doc.save(`Rapport_Global_${exam.roomCode}.pdf`);
      toast.success("Rapport global généré avec succès.");

    } catch (err) {
      toast.error("Erreur lors de la génération du rapport PDF");
      console.error(err);
    }
  };

  if (loading) return <div className="loading">Loading exams...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Professor Dashboard</h1>
        <button className="btn btn-primary" onClick={() => navigate('/professor/create')}>
          Create New Exam
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {exams.length === 0 ? (
        <div className="empty-state">
          <p>No exams created yet. Click "Create New Exam" to get started!</p>
        </div>
      ) : (
        <div className="exam-list">
          {exams.map((exam) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              onEdit={handleEdit}
              onPublish={handlePublish}
              onDelete={handleDelete}
              onViewSubmissions={handleViewSubmissions}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, examId: null, examTitle: '' })}
        onConfirm={confirmDelete}
        title="Delete Exam"
        message={`Are you sure you want to delete "${deleteModal.examTitle}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />

      {/* Submissions Modal */}
      <Modal
        isOpen={submissionsModal.isOpen}
        onClose={() => setSubmissionsModal({ isOpen: false, examId: null, examTitle: '' })}
        title={`Submissions - ${submissionsModal.examTitle}`}
        message=""
        confirmText="Close"
        cancelText=""
        type="primary"
      >
        <div className="submissions-header-actions" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handleDownloadGlobalPDF} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaFilePdf /> Générer Rapport Global (PDF)
          </button>
        </div>
        <div className="submissions-list">
          {submissions.length === 0 ? (
            <p className="no-submissions">No submissions yet.</p>
          ) : (
            submissions.map((submission, index) => (
              <div key={submission.id} className="submission-item">
                <div className="submission-header">
                  <span className="submission-number">#{index + 1}</span>
                  <span className="submission-student">{submission.studentName}</span>
                </div>
                <div className="submission-details" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span className="submission-score">Score: {submission.score}</span>
                  <span className="submission-date">
                    {new Date(submission.submittedAt).toLocaleString()}
                  </span>
                  <button 
                    className="btn btn-outline btn-sm" 
                    onClick={() => handleDownloadReport(submission)}
                    title="Télécharger le rapport Anti-Triche"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <FaFileAlt /> Rapport
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}

export default ProfessorDashboard;
