function QuestionCard({ question, questionNumber, selectedAnswer, onAnswerSelect }) {
  return (
    <div className="question-card">
      <h3>Question {questionNumber}</h3>
      <p className="question-text">{question.text}</p>
      {question.image && (
        <div className="question-image-container" style={{ margin: '1rem 0', textAlign: 'center' }}>
          <img src={question.image} alt="Question" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', border: '1px solid var(--border)' }} />
        </div>
      )}

      <div className="options-list">
        {question.options.map((option) => (
          <div
            key={option.id}
            className={`option-item ${selectedAnswer === option.id ? 'selected' : ''}`}
            onClick={() => onAnswerSelect(question.id, option.id)}
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              value={option.id}
              checked={selectedAnswer === option.id}
              onChange={() => onAnswerSelect(question.id, option.id)}
            />
            <label className="option-text">{option.text}</label>
          </div>
        ))}
      </div>
    </div>
  );
}

export default QuestionCard;
