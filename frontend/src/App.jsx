import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Clock3,
  Code2,
  Compass,
  CircleUserRound,
  Layers3,
  Menu,
  Search,
  Star,
  X,
} from 'lucide-react';
import Techbuddy from './components/Techbuddy.jsx';
import LoginPage from './components/LoginPage.jsx';
import ProfilePage from './components/ProfilePage.jsx';

const categories = ['All courses', 'AI & data', 'Business', 'Design', 'Development'];
const planNames = ['Lite', 'Plus', 'Pro'];

function getRequestedPlan() {
  const requestedPlan = new URLSearchParams(window.location.search).get('plan');
  return planNames.find((plan) => plan.toLowerCase() === requestedPlan?.toLowerCase()) || null;
}

const courses = [
  {
    id: 'data',
    category: 'AI & data',
    title: 'Data analytics, from question to insight',
    level: 'Beginner friendly',
    duration: '6 weeks',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Analytics charts on a computer screen',
    tone: 'sage',
  },
  {
    id: 'product',
    category: 'Business',
    title: 'Think like a product manager',
    level: 'Build practical skills',
    duration: '4 weeks',
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'A team collaborating around a table',
    tone: 'sand',
  },
  {
    id: 'design',
    category: 'Design',
    title: 'Designing digital experiences people love',
    level: 'Portfolio project included',
    duration: '5 weeks',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Colorful design work laid out on a desk',
    tone: 'rose',
  },
  {
    id: 'web',
    category: 'Development',
    title: 'Build your first modern web app',
    level: 'No experience needed',
    duration: '8 weeks',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Laptop displaying a web development workspace',
    tone: 'blue',
  },
  {
    id: 'ai',
    category: 'AI & data',
    title: 'Everyday AI for the way you work',
    level: 'Learn by doing',
    duration: '3 weeks',
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Abstract illustration representing artificial intelligence',
    tone: 'lavender',
  },
  {
    id: 'strategy',
    category: 'Business',
    title: 'Make better decisions with business strategy',
    level: 'For curious professionals',
    duration: '5 weeks',
    rating: '4.7',
    image:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Notebook and laptop on a work table',
    tone: 'peach',
  },
];

const learningSteps = [
  {
    number: '01',
    title: 'Choose a direction',
    description: 'Start with a skill you care about and a clear, achievable goal.',
  },
  {
    number: '02',
    title: 'Learn by making',
    description: 'Short lessons help you put new ideas to work as you learn.',
  },
  {
    number: '03',
    title: 'Show what you know',
    description: 'Finish with practical work you can share with confidence.',
  },
];

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="TechMantra home">
      <span className="brand-symbol" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="brand-name">TechMantra</span>
    </a>
  );
}

function App() {
  const [activeCategory, setActiveCategory] = useState('All courses');
  const [searchText, setSearchText] = useState('');
  const [savedCourses, setSavedCourses] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [authToken, setAuthToken] = useState(
    () => window.sessionStorage.getItem('techmantra_access_token'),
  );
  const [planNotice, setPlanNotice] = useState('');

  useEffect(() => {
    function syncPath() {
      setCurrentPath(window.location.pathname);
    }

    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  function navigate(path) {
    window.history.pushState({}, '', path);
    setCurrentPath(window.location.pathname);

    if (window.location.hash) {
      requestAnimationFrame(() => {
        document.querySelector(window.location.hash)?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function selectPlan(planName) {
    setPlanNotice('');
    if (!authToken) {
      navigate(`/login?plan=${encodeURIComponent(planName)}`);
      return;
    }

    setPlanNotice(
      `You’re signed in. ${planName} enrollment and payment are not available yet.`,
    );
    navigate('/#plans');
  }

  function handleAuthentication({ token }) {
    window.sessionStorage.setItem('techmantra_access_token', token);
    setAuthToken(token);
    const plan = getRequestedPlan();
    setPlanNotice(
      plan
        ? `You’re signed in. ${plan} enrollment and payment are not available yet.`
        : 'You’re signed in to TechMantra.',
    );
    navigate('/#plans');
  }

  const visibleCourses = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === 'All courses' || course.category === activeCategory;
      const matchesSearch =
        !query ||
        `${course.title} ${course.category} ${course.level}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchText]);

  function searchCourses(event) {
    event.preventDefault();
    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
  }

  function toggleSavedCourse(courseId) {
    setSavedCourses((current) =>
      current.includes(courseId)
        ? current.filter((savedId) => savedId !== courseId)
        : [...current, courseId],
    );
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function signOut(redirectTo = '/') {
    window.sessionStorage.removeItem('techmantra_access_token');
    setAuthToken(null);
    setPlanNotice('');
    navigate(redirectTo);
  }

  if (currentPath === '/profile' && authToken) {
    return (
      <ProfilePage
        token={authToken}
        onHome={() => navigate('/#home')}
        onSignOut={() => signOut('/')}
        onSessionExpired={() => signOut('/login')}
      />
    );
  }

  if (currentPath === '/profile') {
    return (
      <LoginPage
        onBack={() => navigate('/#home')}
        onAuthenticated={handleAuthentication}
      />
    );
  }

  if (currentPath === '/login') {
    return (
      <LoginPage
        initialPlan={getRequestedPlan()}
        onBack={() => navigate('/#plans')}
        onAuthenticated={handleAuthentication}
      />
    );
  }

  return (
    <>
    <div className="site-shell" id="home">
      <div className="announcement">
        <span className="announcement-mark" aria-hidden="true">NEW</span>
        <span>Small steps. Serious skills. Meet your next learning path.</span>
        <a href="#courses" aria-label="Explore learning paths">
          Take a look <ArrowRight size={14} strokeWidth={1.8} />
        </a>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
            <a href="#courses" onClick={closeMobileMenu}>Explore</a>
            <a href="#plans" onClick={closeMobileMenu}>Plans</a>
            <a href="#how-it-works" onClick={closeMobileMenu}>How it works</a>
            <a href="#faq" onClick={closeMobileMenu}>FAQ</a>
            <a href="#for-teams" onClick={closeMobileMenu}>For teams</a>
          </nav>
          <div className="header-actions">
            {authToken ? (
              <a
                className="profile-nav-link"
                href="/profile"
                onClick={(event) => {
                  event.preventDefault();
                  navigate('/profile');
                }}
              >
                <CircleUserRound size={19} strokeWidth={1.7} />
                <span>Profile</span>
              </a>
            ) : (
              <a
                className="login-link"
                href="/login"
                onClick={(event) => {
                  event.preventDefault();
                  navigate('/login');
                }}
              >
                Log in
              </a>
            )}
            <a className="button button-dark header-cta" href="#courses">
              Find a course <ArrowUpRight size={15} />
            </a>
          </div>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> A learning space for what’s next</p>
              <h1>Make room for<br />your <em>next thing.</em></h1>
              <p className="hero-description">
                Good work starts with a little curiosity. Find practical courses,
                thoughtful teachers and a path that feels like yours.
              </p>
              <form className="hero-search" onSubmit={searchCourses} role="search">
                <Search size={19} strokeWidth={1.7} aria-hidden="true" />
                <input
                  aria-label="Search courses and skills"
                  placeholder="What would you like to learn?"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
                <button type="submit" aria-label="Search courses">
                  <ArrowRight size={19} strokeWidth={1.8} />
                </button>
              </form>
              <p className="search-hint">
                A few ideas: <button type="button" onClick={() => setSearchText('data')}>data</button>,
                <button type="button" onClick={() => setSearchText('design')}> design</button>,
                <button type="button" onClick={() => setSearchText('web')}> web development</button>
              </p>
              <div className="hero-actions">
                <a className="button button-blue" href="#courses">
                  Explore courses <ArrowRight size={16} />
                </a>
                <a className="text-link" href="#how-it-works">
                  How TechMantra works <ArrowDownRight size={16} />
                </a>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-frame">
                <img
                  className="hero-image"
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=90"
                  alt="Students sharing ideas around a table"
                />
                <div className="image-caption">
                  <span className="caption-kicker">LEARN TOGETHER</span>
                  <span>Real skills grow<br />with real practice.</span>
                </div>
                <div className="image-index" aria-hidden="true">01 / 04</div>
              </div>
              <div className="hero-note">
                <span className="note-icon"><Compass size={18} strokeWidth={1.7} /></span>
                <span><strong>Your pace, your path.</strong><br />Make progress that fits your life.</span>
              </div>
              <span className="hero-side-note">A LITTLE KNOW-HOW GOES A LONG WAY</span>
              <span className="hero-scribble" aria-hidden="true">✳</span>
            </div>
          </div>
          <div className="hero-bottomline">
            <span>LEARN WITH PURPOSE</span>
            <span>01 — 04</span>
            <span>SCROLL TO EXPLORE <ArrowDownRight size={14} /></span>
          </div>
        </section>

        <section className="intro-strip" id="about">
          <p>LESS SCROLLING, MORE SKILL-BUILDING</p>
          <div className="intro-strip-copy">
            <span>Learning should feel less like a checklist and more like a door opening.</span>
            <a href="#how-it-works">A bit about us <ArrowRight size={15} /></a>
          </div>
          <div className="skill-tags" aria-label="Popular subjects">
            <span>Data & AI</span><span>Product</span><span>Design</span><span>Technology</span><span>Business</span>
          </div>
        </section>

        <section className="courses-section section-wrap" id="courses">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> FIND YOUR STARTING POINT</p>
              <h2>Curiosity looks good<br />on you.</h2>
            </div>
            <p className="section-intro">
              Whether you’re switching lanes or sharpening your edge, there’s a
              useful next step waiting here.
            </p>
          </div>

          <div className="course-toolbar">
            <div className="category-tabs" role="tablist" aria-label="Filter courses by subject">
              {categories.map((category) => (
                <button
                  className={`category-tab ${activeCategory === category ? 'active' : ''}`}
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <span className="course-count">{visibleCourses.length} courses to explore</span>
          </div>

          {visibleCourses.length > 0 ? (
            <div className="course-grid">
              {visibleCourses.map((course, index) => {
                const isSaved = savedCourses.includes(course.id);
                return (
                  <article className="course-card" key={course.id}>
                    <a className={`course-image-wrap tone-${course.tone}`} href="#how-it-works">
                      <img src={course.image} alt={course.imageAlt} loading="lazy" />
                      <span className="course-image-label">{course.category}</span>
                      <span className="course-number">0{index + 1}</span>
                    </a>
                    <div className="course-card-body">
                      <div className="course-meta">
                        <span>{course.level}</span>
                        <button
                          className={`save-button ${isSaved ? 'is-saved' : ''}`}
                          type="button"
                          aria-label={isSaved ? `Remove ${course.title} from saved courses` : `Save ${course.title}`}
                          aria-pressed={isSaved}
                          onClick={() => toggleSavedCourse(course.id)}
                        >
                          {isSaved ? <Check size={17} /> : <Bookmark size={17} />}
                        </button>
                      </div>
                      <h3><a href="#how-it-works">{course.title}</a></h3>
                      <div className="course-card-footer">
                        <span><Clock3 size={14} /> {course.duration}</span>
                        <span><Star size={14} fill="currentColor" /> {course.rating}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-results">
              <Search size={21} />
              <p>No courses match that search yet.</p>
              <button type="button" onClick={() => { setSearchText(''); setActiveCategory('All courses'); }}>
                Clear filters
              </button>
            </div>
          )}

          <div className="all-courses-row">
            <span>Not sure where to begin? That’s a perfectly good place to start.</span>
            <button type="button" onClick={() => { setSearchText(''); setActiveCategory('All courses'); }}>
              See all courses <ArrowRight size={16} />
            </button>
          </div>
        </section>

        <section className="method-section" id="how-it-works">
          <div className="method-inner section-wrap">
            <div className="method-intro">
              <p className="eyebrow"><span className="eyebrow-line" /> A THOUGHTFUL WAY TO LEARN</p>
              <h2>Little by little,<br /><em>you get there.</em></h2>
              <p>Useful learning isn’t about doing more. It’s about making time for the right things, then putting them into practice.</p>
              <a className="text-link" href="#courses">Find your first course <ArrowRight size={16} /></a>
            </div>
            <div className="method-steps">
              {learningSteps.map((step) => (
                <article className="method-step" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                  <ArrowUpRight className="step-arrow" size={18} strokeWidth={1.6} />
                </article>
              ))}
              <div className="method-footnote">
                <Layers3 size={17} strokeWidth={1.7} />
                <span>Made for real schedules and real life.</span>
              </div>
            </div>
          </div>
          <span className="method-decor" aria-hidden="true">tm.</span>
        </section>

        <section className="plans-section section-wrap" id="plans">
          <div className="section-heading plans-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> ROOM TO GROW AT YOUR PACE</p>
              <h2>Choose your way<br />to keep learning.</h2>
            </div>
            <p className="section-intro">
              Start with the essentials, or make more room for guided practice.
              Pick a plan that feels right for you.
            </p>
          </div>
          <p className="pricing-note">
            Proposed monthly pricing in INR. Plan enrollment and online payments
            are not connected yet.
          </p>
          {planNotice && <p className="plan-notice" role="status">{planNotice}</p>}
          <div className="plans-grid">
            <article className="plan-card">
              <div className="plan-topline">
                <span className="plan-name">Lite</span>
                <span className="plan-edition">A GOOD PLACE TO BEGIN</span>
              </div>
              <p className="plan-description">Build a steady learning habit, one course at a time.</p>
              <p className="plan-price"><span>₹</span>499 <small>/ month</small></p>
              <button className="plan-cta" type="button" onClick={() => selectPlan('Lite')}>
                Get Lite <ArrowRight size={15} />
              </button>
              <div className="plan-divider" />
              <p className="plan-includes">INCLUDES</p>
              <ul>
                <li><Check size={15} /> Up to 3 courses</li>
                <li><Check size={15} /> Self-paced lessons</li>
                <li><Check size={15} /> Learning progress tracking</li>
              </ul>
            </article>
            <article className="plan-card plan-card-featured">
              <div className="plan-topline">
                <span className="plan-name">Plus</span>
                <span className="plan-edition">MORE ROOM TO EXPLORE</span>
              </div>
              <p className="plan-description">Keep momentum with a wider library and hands-on work.</p>
              <p className="plan-price"><span>₹</span>999 <small>/ month</small></p>
              <button className="plan-cta" type="button" onClick={() => selectPlan('Plus')}>
                Get Plus <ArrowRight size={15} />
              </button>
              <div className="plan-divider" />
              <p className="plan-includes">EVERYTHING IN LITE, PLUS</p>
              <ul>
                <li><Check size={15} /> Full course library</li>
                <li><Check size={15} /> Guided project briefs</li>
                <li><Check size={15} /> Downloadable practice notes</li>
              </ul>
            </article>
            <article className="plan-card">
              <div className="plan-topline">
                <span className="plan-name">Pro</span>
                <span className="plan-edition">LEARN WITH MORE SUPPORT</span>
              </div>
              <p className="plan-description">Add live learning and thoughtful feedback to your practice.</p>
              <p className="plan-price"><span>₹</span>1,999 <small>/ month</small></p>
              <button className="plan-cta" type="button" onClick={() => selectPlan('Pro')}>
                Get Pro <ArrowRight size={15} />
              </button>
              <div className="plan-divider" />
              <p className="plan-includes">EVERYTHING IN PLUS, PLUS</p>
              <ul>
                <li><Check size={15} /> Monthly live group session</li>
                <li><Check size={15} /> Project feedback session</li>
                <li><Check size={15} /> Priority learning support</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="teams-section section-wrap" id="for-teams">
          <div className="teams-card">
            <div className="teams-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> FOR TEAMS WITH BIG PLANS</p>
              <h2>Grow together.<br /><em>Go further.</em></h2>
              <p>Give your people space to build practical skills, share what they know and take on what’s next.</p>
              <a className="button button-dark" href="#connect">
                Start a partnership conversation <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="teams-art" aria-hidden="true">
              <div className="art-ring ring-one" />
              <div className="art-ring ring-two" />
              <div className="art-core"><Code2 size={38} strokeWidth={1.25} /></div>
              <span className="art-word word-one">curious</span>
              <span className="art-word word-two">capable</span>
              <span className="art-word word-three">together</span>
              <span className="art-star">✳</span>
            </div>
          </div>
        </section>

        <section className="connect-section section-wrap" id="connect">
          <div className="connect-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> LET’S MAKE SOMETHING MEANINGFUL</p>
            <h2>Have a partnership<br />in mind?</h2>
            <p>We’d be glad to hear what you’re working on. Reach out and start a conversation with TechMantra.</p>
          </div>
          <div className="connect-options">
            <a href="mailto:er.priyanshu1906@gmail.com">
              <span className="connect-label">EMAIL</span>
              <span className="connect-value">er.priyanshu1906@gmail.com</span>
              <ArrowUpRight size={17} />
            </a>
            <a href="tel:8949275054">
              <span className="connect-label">CALL</span>
              <span className="connect-value">8949275054</span>
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>

        <section className="faq-section section-wrap" id="faq">
          <div className="faq-intro">
            <p className="eyebrow"><span className="eyebrow-line" /> A FEW THINGS YOU MAY BE WONDERING</p>
            <h2>Good questions<br /><em>deserve answers.</em></h2>
            <p>Still curious? Start a conversation and we’ll point you in the right direction.</p>
            <a className="text-link" href="mailto:er.priyanshu1906@gmail.com">
              Ask us directly <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="faq-list">
            <details>
              <summary>Do I need experience before I start?</summary>
              <p>No. Course cards identify beginner-friendly options, so you can choose a starting point that matches your experience.</p>
            </details>
            <details>
              <summary>How are the plans priced?</summary>
              <p>The proposed plans are monthly subscriptions priced in Indian rupees. Enrollment and payment processing are not available on this preview yet.</p>
            </details>
            <details>
              <summary>What’s included in Pro?</summary>
              <p>Pro is proposed to include the Plus plan features, a monthly live group session, a project feedback session and priority learning support.</p>
            </details>
            <details>
              <summary>Can my company explore a learning partnership?</summary>
              <p>Absolutely. Contact us by email or phone and tell us a little about your team’s learning goals.</p>
            </details>
            <details>
              <summary>Can I pay for a plan on this page?</summary>
              <p>Not yet. The prices are a preview, and online enrollment and payment processing are not connected.</p>
            </details>
          </div>
        </section>

        <section className="closing-section">
          <div className="closing-inner">
            <p className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT CHAPTER IS YOURS TO SHAPE</p>
            <h2>Start with one<br /><em>good question.</em></h2>
            <a className="button button-light" href="#courses">
              Find something to learn <ArrowRight size={16} />
            </a>
            <span className="closing-aside">NO PERFECT PLAN REQUIRED.</span>
          </div>
          <div className="closing-decoration" aria-hidden="true"><span>TM</span><span>Learn<br />what’s<br />next.</span></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p>Make space for the skills<br />that move you forward.</p>
          </div>
          <div className="footer-links">
            <div><p>EXPLORE</p><a href="#courses">Courses</a><a href="#plans">Plans</a><a href="#how-it-works">How it works</a></div>
            <div><p>TECHMANTRA</p><a href="#about">Our approach</a><a href="#for-teams">For teams</a><a href="#faq">FAQ</a></div>
            <div><p>SAY HELLO</p><a href="mailto:er.priyanshu1906@gmail.com">Get in touch</a><a href="#home">Back to top ↑</a></div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 TechMantra. Made for curious minds.</span>
          <span>Learn at your own pace. Keep moving forward.</span>
        </div>
      </footer>
    </div>
    <Techbuddy />
    </>
  );
}

export default App;
