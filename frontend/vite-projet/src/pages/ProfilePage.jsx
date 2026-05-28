import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile, getCurrentUser } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import { FaUser, FaIdCard, FaCamera, FaChevronRight, FaRegIdCard, FaEdit, FaTimes } from 'react-icons/fa';
import ScrollReveal from '../components/ScrollReveal';
import './ProfilePage.css';

function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    cin: '',
    profilePhoto: null
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [savedPhoto, setSavedPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileExists, setProfileExists] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser();
        if (userData.cin) {
          setFormData(prev => ({ ...prev, cin: userData.cin }));
          setProfileExists(true);
        } else {
          setIsEditing(true); // Default to editing if profile is incomplete
        }
        if (userData.profilePhoto) {
          setPhotoPreview(userData.profilePhoto);
          setSavedPhoto(userData.profilePhoto);
        }
      } catch (err) {
        console.error('Error fetching user:', err);
      }
    };
    fetchUser();
  }, []);

  const handleCinChange = (e) => {
    setFormData({
      ...formData,
      cin: e.target.value
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        setFormData((prev) => ({
          ...prev,
          profilePhoto: reader.result
        }));
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    if (isEditing) fileInputRef.current?.click();
  };

  const removePhoto = (e) => {
    e?.stopPropagation();
    setPhotoPreview(savedPhoto);
    setFormData((prev) => ({ ...prev, profilePhoto: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.cin.trim()) {
      toast.warning('Please enter your CIN');
      return;
    }

    setLoading(true);
    try {
      await updateProfile({
        cin: formData.cin,
        profilePhoto: formData.profilePhoto
      });
      
      updateUser({ profileCompleted: true, cin: formData.cin });
      toast.success('Profil mis à jour !');
      setProfileExists(true);
      setIsEditing(false);
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    if (user?.role === 'PROFESSOR') {
      navigate('/professor/home');
    } else {
      navigate('/student/home');
    }
  };

  return (
    <div className="profile-page">
      <ScrollReveal animation="reveal" className="profile-wrapper">
        <div className={`profile-container ${!isEditing ? 'view-mode' : 'edit-mode'}`}>
          
          {/* Header Section */}
          <div className="profile-header">
            <div className="profile-avatar-section">
              <div className={`avatar-wrapper ${isEditing ? 'editable' : ''}`} onClick={triggerFileInput}>
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="avatar-img" />
                ) : (
                  <div className="avatar-placeholder">
                    <FaUser size={60} />
                  </div>
                )}
                {isEditing && (
                  <div className="avatar-overlay">
                    <FaCamera size={24} />
                  </div>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />
              {isEditing && (
                <div className="avatar-actions">
                  <p className="avatar-hint">
                    {photoPreview ? 'Cliquez sur la photo pour en choisir une autre' : 'Cliquez pour ajouter une photo'}
                  </p>
                  {photoPreview && formData.profilePhoto && (
                    <button type="button" className="btn-remove-photo" onClick={removePhoto}>
                      <FaTimes size={12} /> Annuler l&apos;image
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="profile-intro">
              <h1>{isEditing ? 'Éditer votre profil' : user?.fullName || 'Mon Profil'}</h1>
              <p className="profile-subtitle">
                {isEditing 
                  ? 'Mettez à jour vos informations personnelles.' 
                  : 'Voici un aperçu de vos informations enregistrées.'}
              </p>
            </div>
            
            {!isEditing && (
              <button className="btn btn-primary edit-toggle-btn" onClick={() => setIsEditing(true)}>
                <FaEdit /> Modifier le profil
              </button>
            )}
          </div>

          {/* Content Section */}
          {isEditing ? (
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-section">
                <div className="form-group-modern">
                  <label>
                    <FaRegIdCard className="field-icon" /> Numero de CIN *
                  </label>
                  <div className="input-with-icon">
                    <input
                      type="text"
                      value={formData.cin}
                      onChange={handleCinChange}
                      required
                      placeholder="Ex: AB123456"
                    />
                  </div>
                </div>
                
                <div className="user-info-readonly">
                  <div className="info-item">
                    <span className="info-label">Nom Complet</span>
                    <span className="info-value">{user?.fullName || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Email</span>
                    <span className="info-value">{user?.email || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Rôle</span>
                    <span className="info-badge">{user?.role}</span>
                  </div>
                </div>
              </div>

              <div className="profile-actions-modern">
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  {!loading && <FaChevronRight size={14} />}
                </button>
                {profileExists ? (
                  <button type="button" className="btn btn-ghost" onClick={() => setIsEditing(false)}>
                    Annuler
                  </button>
                ) : (
                  <button type="button" className="btn btn-ghost" onClick={handleSkip}>
                    Passer pour le moment
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="profile-view-content">
              <div className="info-grid">
                <div className="info-card">
                  <FaRegIdCard className="card-icon" />
                  <div className="card-text">
                    <span className="label">CIN</span>
                    <span className="value">{formData.cin}</span>
                  </div>
                </div>
                <div className="info-card">
                  <FaUser className="card-icon" />
                  <div className="card-text">
                    <span className="label">Nom Complet</span>
                    <span className="value">{user?.fullName || 'N/A'}</span>
                  </div>
                </div>
              </div>
              
              <div className="full-info-list">
                <div className="list-item">
                  <span className="label">Email :</span>
                  <span className="value">{user?.email || 'N/A'}</span>
                </div>
                <div className="list-item">
                  <span className="label">Type de Compte :</span>
                  <span className="value badge-role">{user?.role}</span>
                </div>
              </div>

              <div className="view-footer">
                <button className="btn btn-outline" onClick={handleSkip}>
                  Retour à l'accueil
                </button>
              </div>
            </div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}

export default ProfilePage;
