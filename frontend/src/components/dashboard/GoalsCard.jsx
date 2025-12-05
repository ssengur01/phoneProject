import { useState, useEffect } from 'react';
import './GoalsCard.css';

const GoalsCard = () => {
  const [goals, setGoals] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [newGoal, setNewGoal] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState('');

  // Get tenant-specific localStorage key
  const getStorageKey = () => {
    const tenant = JSON.parse(localStorage.getItem('tenant') || '{}');
    const tenantId = tenant.id || 'default';
    return `dailyGoals_${tenantId}`;
  };

  // Load goals from localStorage on mount
  useEffect(() => {
    const storageKey = getStorageKey();
    const savedGoals = localStorage.getItem(storageKey);
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    } else {
      // Default goals
      const defaultGoals = [
        'Envanter kontrolü yapılacak',
        'Bekleyen servisler tamamlanacak',
        'Günlük rapor hazırlanacak',
      ];
      setGoals(defaultGoals);
      localStorage.setItem(storageKey, JSON.stringify(defaultGoals));
    }
  }, []);

  // Save goals to localStorage whenever they change
  const saveGoals = (updatedGoals) => {
    setGoals(updatedGoals);
    const storageKey = getStorageKey();
    localStorage.setItem(storageKey, JSON.stringify(updatedGoals));
  };

  const handleAddGoal = () => {
    if (newGoal.trim()) {
      const updatedGoals = [...goals, newGoal.trim()];
      saveGoals(updatedGoals);
      setNewGoal('');
    }
  };

  const handleDeleteGoal = (index) => {
    const updatedGoals = goals.filter((_, i) => i !== index);
    saveGoals(updatedGoals);
  };

  const handleStartEdit = (index) => {
    setEditingIndex(index);
    setEditingText(goals[index]);
  };

  const handleSaveEdit = () => {
    if (editingText.trim() && editingIndex !== null) {
      const updatedGoals = [...goals];
      updatedGoals[editingIndex] = editingText.trim();
      saveGoals(updatedGoals);
      setEditingIndex(null);
      setEditingText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingText('');
  };

  const handleKeyPress = (e, action) => {
    if (e.key === 'Enter') {
      action();
    } else if (e.key === 'Escape') {
      if (action === handleSaveEdit) {
        handleCancelEdit();
      }
    }
  };

  return (
    <div className="info-card goals-card">
      <div className="goals-header">
        <h3>🎯 Bugünün Hedefleri</h3>
        <button
          className="goals-toggle-btn"
          onClick={() => setIsEditing(!isEditing)}
          title={isEditing ? 'Düzenlemeyi Kapat' : 'Hedefleri Düzenle'}
        >
          {isEditing ? '✓' : '✏️'}
        </button>
      </div>

      <ul className="goals-list">
        {goals.length === 0 ? (
          <li className="no-goals">Henüz hedef eklenmemiş</li>
        ) : (
          goals.map((goal, index) => (
            <li key={index} className="goal-item">
              {editingIndex === index ? (
                <div className="goal-edit-container">
                  <input
                    type="text"
                    className="goal-edit-input"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => handleKeyPress(e, handleSaveEdit)}
                    autoFocus
                  />
                  <div className="goal-edit-actions">
                    <button
                      className="goal-save-btn"
                      onClick={handleSaveEdit}
                      title="Kaydet"
                    >
                      ✓
                    </button>
                    <button
                      className="goal-cancel-btn"
                      onClick={handleCancelEdit}
                      title="İptal"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="goal-text">{goal}</span>
                  {isEditing && (
                    <div className="goal-actions">
                      <button
                        className="goal-edit-btn"
                        onClick={() => handleStartEdit(index)}
                        title="Düzenle"
                      >
                        ✏️
                      </button>
                      <button
                        className="goal-delete-btn"
                        onClick={() => handleDeleteGoal(index)}
                        title="Sil"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))
        )}
      </ul>

      {isEditing && (
        <div className="goal-add-container">
          <input
            type="text"
            className="goal-add-input"
            placeholder="Yeni hedef ekle..."
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            onKeyDown={(e) => handleKeyPress(e, handleAddGoal)}
          />
          <button
            className="goal-add-btn"
            onClick={handleAddGoal}
            disabled={!newGoal.trim()}
            title="Hedef Ekle"
          >
            ➕
          </button>
        </div>
      )}
    </div>
  );
};

export default GoalsCard;
