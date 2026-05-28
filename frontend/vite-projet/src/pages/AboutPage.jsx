import ScrollReveal from '../components/ScrollReveal';
import './AboutPage.css';

function AboutPage() {
  return (
    <div className="about-page">
      <div className="about-container">
        <ScrollReveal animation="fade-up">
          <h1>About E-Learning Platform</h1>
        </ScrollReveal>
        
        <ScrollReveal animation="fade-up" delay={200}>
          <section className="about-section">
            <h2>Our Mission</h2>
            <p>
              We aim to revolutionize the way educational institutions conduct examinations. 
              Our platform provides a seamless, secure, and efficient solution for creating, 
              managing, and taking exams online.
            </p>
          </section>
        </ScrollReveal>

        <section className="about-section">
          <ScrollReveal animation="fade-up">
            <h2>What We Offer</h2>
          </ScrollReveal>
          <div className="offerings">
            <ScrollReveal animation="fade-left" delay={200} className="offering-item">
              <div>
                <h3>For Professors</h3>
                <ul>
                  <li>Create comprehensive MCQ exams</li>
                  <li>Manage question banks effectively</li>
                  <li>Publish exams with unique room codes</li>
                  <li>Monitor student submissions in real-time</li>
                  <li>View detailed results and analytics</li>
                </ul>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="fade-right" delay={400} className="offering-item">
              <div>
                <h3>For Students</h3>
                <ul>
                  <li>Join exams easily with room codes</li>
                  <li>Take exams in a user-friendly interface</li>
                  <li>Get instant results and scores</li>
                  <li>Review answers and performance</li>
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section className="about-section">
          <ScrollReveal animation="fade-up">
            <h2>Why Choose Us?</h2>
          </ScrollReveal>
          <div className="benefits">
            <ScrollReveal animation="scale-in" delay={100} className="benefit">
              <div>
                <strong>Secure</strong>
                <p>JWT authentication ensures only authorized users can access exams</p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="scale-in" delay={200} className="benefit">
              <div>
                <strong>Efficient</strong>
                <p>Auto-grading system provides instant feedback</p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="scale-in" delay={300} className="benefit">
              <div>
                <strong>Scalable</strong>
                <p>Built with modern technologies for optimal performance</p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="scale-in" delay={400} className="benefit">
              <div>
                <strong>User-Friendly</strong>
                <p>Clean, intuitive interface for both professors and students</p>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AboutPage;
