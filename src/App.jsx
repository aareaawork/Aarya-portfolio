import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './App.css'
import AmbientBackground from './AmbientBackground.jsx'
import PortfolioAssistant from './PortfolioAssistant.jsx'

gsap.registerPlugin(ScrollTrigger)

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

const CURRENT_YEAR = new Date().getFullYear()
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const INITIAL_FORM_DATA = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
}

const SOCIAL_CHANNELS = [
  {
    id: 'linkedin',
    label: 'Connect on LinkedIn',
    value: 'linkedin.com/in/aareaa-ambule',
    href: 'https://www.linkedin.com/in/aareaa-ambule-3b4665380/',
    icon: 'linkedin',
  },
  {
    id: 'github',
    label: 'GitHub',
    value: 'github.com/aareaawork',
    href: 'https://github.com/aareaawork',
    icon: 'github',
  },
]

const PROJECTS_DATA = [
  {
    id: 'adaptive-llm-router-lab',
    featured: true,
    visual: 'screenshot',
    image: '/projects/adaptive-llm-router-lab.png',
    imageAlt:
      'Adaptive LLM Router Lab live router playground showing rule-based V2 query routing between GPT-OSS 20B and 120B',
    title: 'Adaptive LLM Router Lab',
    category: 'AI Systems / LLM Routing',
    status: 'Featured · Live',
    description:
      'An explainable, rule-based adaptive LLM routing system that automatically selects between smaller and larger language models based on incoming query complexity, exploring the trade-offs between response quality and inference latency.',
    techStack: ['Python', 'Streamlit', 'Groq API', 'JSON', 'Git', 'GitHub'],
    contribution: 'Personal project',
    liveUrl:
      'https://adaptive-llm-router-lab-cbg2jebwgmojb4ea6vewua.streamlit.app/',
    githubUrl: 'https://github.com/aareaawork/Adaptive-llm-router-lab',
    highlights: [
      'Adaptive model selection using Router V2 between GPT-OSS 20B and GPT-OSS 120B',
      'Rule-based query complexity analysis with transparent routing reasons',
      'Router V1 vs. V2 comparison alongside manual Small and Big baselines',
      'Live inference latency measurement and LLM-as-judge benchmark evaluation',
    ],
    details: [
      {
        label: 'Routing approach',
        value:
          'Explainable, rule-based complexity scoring (Router V2) rather than a trained machine-learning classifier.',
      },
      {
        label: 'Models & inference',
        value:
          'Routes queries between GPT-OSS 20B (Small) and GPT-OSS 120B (Big) via the Groq API with live latency tracking.',
      },
      {
        label: 'Evaluation',
        value:
          'Compares Router V1, Router V2, and manual Small/Big baselines using benchmarking and LLM-as-judge scoring to study quality-vs-latency trade-offs.',
      },
    ],
  },
  {
    id: 'rag',
    visual: 'rag',
    title: 'RAG Project',
    category: 'AI / Machine Learning',
    status: 'Experiment',
    description:
      'A Python-based experiment exploring Retrieval-Augmented Generation and how external knowledge can be used alongside language models.',
    techStack: ['Python', 'RAG', 'LLMs'],
    contribution: 'Personal project',
    githubUrl: 'https://github.com/aareaawork/Rag_project',
    details: [
      {
        label: 'What it explores',
        value:
          'Retrieval-Augmented Generation and connecting external knowledge to language model responses.',
      },
      {
        label: 'Learning focus',
        value: 'Python, retrieval concepts, and working with LLMs.',
      },
      { label: 'Type', value: 'Personal experiment.' },
    ],
  },
  {
    id: 'chatbot',
    visual: 'chatbot',
    title: 'LLM Chatbot',
    category: 'Generative AI',
    status: 'Experiment',
    description:
      'An experimental chatbot built using a Large Language Model, exploring conversational AI and model integration.',
    techStack: ['Python', 'LLMs', 'Google Colab'],
    contribution: 'Personal project',
    githubUrl: 'https://github.com/aareaawork/ChatBot1',
    details: [
      {
        label: 'What it explores',
        value: 'Building a conversational interface around a Large Language Model.',
      },
      {
        label: 'Learning focus',
        value: 'Python, conversational AI, and model integration.',
      },
      { label: 'Type', value: 'Personal experiment.' },
    ],
  },
  {
    id: 'enigma',
    visual: 'enigma',
    title: 'ENIGMA 2.0',
    category: 'AI / Team Project',
    status: 'Team Project',
    description:
      'An Intelligent Interview Simulation System designed to explore AI-assisted interview preparation, including coding and voice explanations, resume-based questions, feedback, and analytics.',
    techStack: [],
    contribution:
      'Frontend Developer — contributed to frontend/UI implementation as part of a team.',
    githubUrl: 'https://github.com/aareaawork/ENIGMA-2.0',
    details: [
      {
        label: 'What it explores',
        value: 'An AI-based interview simulation system.',
      },
      {
        label: 'My contribution',
        value: 'Frontend/UI development as part of a team.',
      },
      {
        label: 'Project scope',
        value:
          'Interview preparation, coding and voice explanations, resume-based questions, feedback, and analytics.',
      },
      { label: 'Type', value: 'Team project.' },
    ],
  },
]

const SKILLS_DATA = [
  {
    id: 'c',
    name: 'C',
    category: 'Programming',
    status: 'Core Foundation',
    summary:
      'Learning how memory, pointers, and low-level logic work—building strong problem-solving habits from the ground up.',
    pos: { x: 18, y: 22 },
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'Programming',
    status: 'Core Foundation',
    summary:
      'Practicing object-oriented programming, algorithms, and structured problem-solving through coursework and coding exercises.',
    pos: { x: 48, y: 14 },
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Programming & AI',
    status: 'Active Practice',
    summary:
      'My go-to language for quick experiments, clean scripting, and exploring how AI tools and models fit together.',
    pos: { x: 80, y: 24 },
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Web Fundamentals',
    status: 'Building With',
    summary:
      'Structuring semantic, accessible web pages that form the clean backbone of every frontend project.',
    pos: { x: 22, y: 54 },
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Web Fundamentals',
    status: 'Building With',
    summary:
      'Crafting responsive layouts, typography, subtle animations, and visual polish—like the interface you are viewing right now.',
    pos: { x: 50, y: 48 },
  },
  {
    id: 'llms',
    name: 'LLMs',
    category: 'AI Exploration',
    status: 'Exploring',
    summary:
      'Exploring how Large Language Models reason, respond, and power helpful conversational interfaces.',
    pos: { x: 82, y: 56 },
  },
  {
    id: 'rag',
    name: 'RAG',
    category: 'AI Exploration',
    status: 'Exploring',
    summary:
      'Experimenting with Retrieval-Augmented Generation—connecting language models to external knowledge for grounded answers.',
    pos: { x: 34, y: 82 },
  },
  {
    id: 'chatbots',
    name: 'AI Chatbots',
    category: 'AI Exploration',
    status: 'Exploring',
    summary:
      'Tinkering with conversational flows and prompt design to build interactive, approachable AI assistants.',
    pos: { x: 68, y: 82 },
  },
]

const SKILL_CONNECTIONS = [
  ['c', 'cpp'],
  ['cpp', 'python'],
  ['html', 'css'],
  ['css', 'llms'],
  ['python', 'llms'],
  ['llms', 'rag'],
  ['llms', 'chatbots'],
  ['rag', 'chatbots'],
]

const ABOUT_DETAILS = [
  { label: 'Education', value: 'B.Tech · 2nd Year' },
  { label: 'Foundation', value: 'C, C++, Python, HTML & CSS' },
  { label: 'Personality', value: 'Calm, curious, creative & a little bubbly' },
  { label: 'Focus', value: 'Web development & interactive experiences' },
]

function App() {
  const pageRef = useRef(null)
  const heroRef = useRef(null)
  const aboutRef = useRef(null)
  const skillsRef = useRef(null)
  const projectsRef = useRef(null)
  const contactRef = useRef(null)
  const photoFrameRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [aboutVisible, setAboutVisible] = useState(false)
  const [skillsVisible, setSkillsVisible] = useState(false)
  const [projectsVisible, setProjectsVisible] = useState(false)
  const [contactVisible, setContactVisible] = useState(false)
  const [activeSkillId, setActiveSkillId] = useState(SKILLS_DATA[0].id)
  const [expandedProjectId, setExpandedProjectId] = useState(null)
  const [formData, setFormData] = useState(INITIAL_FORM_DATA)
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitState, setSubmitState] = useState({ type: '', message: '' })

  const activeSkill =
    SKILLS_DATA.find((skill) => skill.id === activeSkillId) ?? SKILLS_DATA[0]

  // Reveal sections smoothly when they enter the viewport
  useEffect(() => {
    const targets = [
      { el: aboutRef.current, setVisible: setAboutVisible },
      { el: skillsRef.current, setVisible: setSkillsVisible },
      { el: projectsRef.current, setVisible: setProjectsVisible },
      { el: contactRef.current, setVisible: setContactVisible },
    ]

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const match = targets.find((item) => item.el === entry.target)
          if (match) {
            match.setVisible(true)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.16 }
    )

    targets.forEach((item) => {
      if (item.el) observer.observe(item.el)
    })

    return () => observer.disconnect()
  }, [])

  // GSAP ScrollTrigger parallax & progressive section reveals
  useEffect(() => {
    const mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 769px)',
        isMobile: '(max-width: 768px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions
        if (reduceMotion) return

        // Desktop-only multi-layer scroll parallax
        if (isDesktop) {
          gsap.to('.hero-grid', {
            y: 65,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })

          gsap.to('.hero-glow-mint', {
            y: -75,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })

          gsap.to('.hero-glow-chrome', {
            y: 55,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })

          gsap.to('.hero-visual', {
            y: 48,
            scale: 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })

          gsap.to('.hero-content', {
            y: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })

          // About section parallax
          gsap.to('.about-depth-glow', {
            y: -45,
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.about-visual', {
            y: -22,
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.about-chrome-ring', {
            y: -34,
            rotation: 28,
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.about-chrome-dot', {
            y: 26,
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          // Skills section parallax
          gsap.to('.skills-depth-glow', {
            y: 40,
            ease: 'none',
            scrollTrigger: {
              trigger: '.skills-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.constellation-glow', {
            y: -28,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: '.skills-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.skills-constellation', {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: '.skills-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          // Projects section parallax
          gsap.to('.projects-depth-glow', {
            y: -40,
            ease: 'none',
            scrollTrigger: {
              trigger: '.projects-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.projects-grid', {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: '.projects-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          // Contact section parallax
          gsap.to('.contact-depth-glow', {
            y: -40,
            ease: 'none',
            scrollTrigger: {
              trigger: '.contact-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.signal-graphic', {
            y: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: '.contact-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          })
        }

        // Progressive ScrollTrigger reveals
        gsap.from('.about-content > *', {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.about-content',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.skills-header > *', {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.skills-header',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.skill-node', {
          scale: 0.9,
          y: 12,
          opacity: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.skills-constellation',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.skill-inspector', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.skill-inspector',
            start: 'top 86%',
            once: true,
          },
        })

        gsap.from('.projects-header > *', {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.projects-header',
            start: 'top 84%',
            once: true,
          },
        })

        // Individual scroll-triggered reveal for each project card
        const projectCards = gsap.utils.toArray('.project-card')
        projectCards.forEach((card, idx) => {
          const isFeatured = card.classList.contains('is-featured')
          const staggerOffset = isFeatured ? 0 : ((idx - 1) % 3) * 0.08

          gsap.from(card, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            delay: staggerOffset,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          })

          // Staggered inner content reveal for the featured project card
          if (isFeatured) {
            const featuredTl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: 'top 82%',
                once: true,
              },
            })

            featuredTl
              .from(card.querySelector('.visual-screenshot'), {
                y: 16,
                opacity: 0,
                duration: 0.55,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              })
              .from(
                card.querySelector('.project-meta'),
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.4,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.38'
              )
              .from(
                card.querySelector('.project-title'),
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.42,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.3'
              )
              .from(
                card.querySelectorAll('.project-desc, .project-contribution'),
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.42,
                  stagger: 0.06,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.28'
              )
              .from(
                card.querySelectorAll('.project-highlights li'),
                {
                  y: 8,
                  opacity: 0,
                  duration: 0.36,
                  stagger: 0.05,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.25'
              )
              .from(
                card.querySelectorAll('.project-tag'),
                {
                  y: 8,
                  opacity: 0,
                  duration: 0.32,
                  stagger: 0.04,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.22'
              )
              .from(
                card.querySelector('.project-footer'),
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.4,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.2'
              )
          }
        })

        gsap.from('.contact-info > *', {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.contact-info',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.contact-terminal', {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.contact-terminal',
            start: 'top 86%',
            once: true,
          },
        })
      },
      pageRef
    )

    return () => mm.revert()
  }, [])

  // Close mobile menu when pressing Escape
  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  // Single global cursor light & Hero parallax source (zero React re-renders)
  useEffect(() => {
    const page = pageRef.current
    if (!page) return

    const handleGlobalPointerMove = (event) => {
      if (event.pointerType === 'touch') return

      page.style.setProperty('--gx', `${event.clientX.toFixed(1)}px`)
      page.style.setProperty('--gy', `${event.clientY.toFixed(1)}px`)
      page.style.setProperty('--cursor-light-opacity', '1')

      const hero = heroRef.current
      if (hero) {
        const x = (event.clientX / window.innerWidth - 0.5) * 2
        const y = (event.clientY / window.innerHeight - 0.5) * 2
        hero.style.setProperty('--mx', x.toFixed(3))
        hero.style.setProperty('--my', y.toFixed(3))
      }
    }

    const handleGlobalPointerLeave = () => {
      page.style.setProperty('--cursor-light-opacity', '0')
      const hero = heroRef.current
      if (hero) {
        hero.style.setProperty('--mx', '0')
        hero.style.setProperty('--my', '0')
      }
    }

    window.addEventListener('pointermove', handleGlobalPointerMove, {
      passive: true,
    })
    document.documentElement.addEventListener(
      'mouseleave',
      handleGlobalPointerLeave
    )
    window.addEventListener('blur', handleGlobalPointerLeave)

    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove)
      document.documentElement.removeEventListener(
        'mouseleave',
        handleGlobalPointerLeave
      )
      window.removeEventListener('blur', handleGlobalPointerLeave)
    }
  }, [])

  // Subtle restrained tilt for the About portrait frame
  const handlePhotoMove = (event) => {
    if (event.pointerType === 'touch') return

    const frame = photoFrameRef.current
    if (!frame) return

    const rect = frame.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2

    frame.style.setProperty('--ax', x.toFixed(3))
    frame.style.setProperty('--ay', y.toFixed(3))
  }

  const handlePhotoLeave = () => {
    const frame = photoFrameRef.current
    if (!frame) return

    frame.style.setProperty('--ax', '0')
    frame.style.setProperty('--ay', '0')
  }

  // Subtle mouse-responsive depth for Skills inspector card
  const handleInspectorMove = (event) => {
    if (event.pointerType === 'touch') return
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    const sx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const sy = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    el.style.setProperty('--sx', sx.toFixed(3))
    el.style.setProperty('--sy', sy.toFixed(3))
  }

  const handleInspectorLeave = (event) => {
    const el = event.currentTarget
    el.style.setProperty('--sx', '0')
    el.style.setProperty('--sy', '0')
  }

  // Ensure anchor links scroll smoothly even if the hash is already active in the URL
  const handleNavClick = (event, href) => {
    setMenuOpen(false)
    if (window.location.hash === href) {
      event.preventDefault()
      const target = document.querySelector(href)
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Subtle hover spotlight & slight 3D tilt for project cards
  const handleCardMove = (event) => {
    if (event.pointerType === 'touch') return

    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    const px = ((event.clientX - rect.left) / rect.width) * 100
    const py = ((event.clientY - rect.top) / rect.height) * 100
    const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -4
    const ry = ((event.clientX - rect.left) / rect.width - 0.5) * 4

    card.style.setProperty('--px', `${px.toFixed(1)}%`)
    card.style.setProperty('--py', `${py.toFixed(1)}%`)
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
  }

  const handleCardLeave = (event) => {
    const card = event.currentTarget
    card.style.setProperty('--px', '50%')
    card.style.setProperty('--py', '50%')
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
  }

  const toggleProjectDetails = (id) => {
    setExpandedProjectId((prev) => (prev === id ? null : id))
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (submitState.message) {
      setSubmitState({ type: '', message: '' })
    }
  }

  const validateContactForm = (values) => {
    const errors = {}
    const name = values.name.trim()
    const email = values.email.trim()
    const subject = values.subject.trim()
    const message = values.message.trim()

    if (name.length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).'
    }
    if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.'
    }
    if (subject.length < 2) {
      errors.subject = 'Please enter a subject.'
    }
    if (message.length < 10) {
      errors.message = 'Please enter a message (at least 10 characters).'
    }

    return errors
  }

  const handleContactSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const errors = validateContactForm(formData)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      setSubmitState({
        type: 'error',
        message: 'Please check the highlighted fields before sending.',
      })
      return
    }

    setIsSubmitting(true)
    setSubmitState({ type: '', message: '' })

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          website: formData.website,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.error ||
            'Unable to send your message right now. Please try again.'
        )
      }

      setFormData(INITIAL_FORM_DATA)
      setFormErrors({})
      setSubmitState({
        type: 'success',
        message: 'Message sent successfully. Thanks for reaching out!',
      })
    } catch (error) {
      setSubmitState({
        type: 'error',
        message:
          error.message ||
          'Something went wrong while sending. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div ref={pageRef} className="page-shell">
      <AmbientBackground />
      <div className="global-cursor-light" aria-hidden="true" />
      {/* Top Navigation */}
      <header className="navbar">
        <div className="navbar-inner">
          <a href="#top" className="brand" aria-label="Aarya Home">
            <span className="brand-dot" aria-hidden="true" />
            <span className="brand-name">AARYA</span>
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                onClick={(event) => handleNavClick(event, item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className={`menu-bar ${menuOpen ? 'open' : ''}`} />
            <span className={`menu-bar ${menuOpen ? 'open' : ''}`} />
          </button>
        </div>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <nav className="mobile-menu" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-link"
                onClick={(event) => handleNavClick(event, item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <main id="top">
        <section ref={heroRef} className="hero">
          {/* Subtle atmospheric background layers */}
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-glow hero-glow-mint" aria-hidden="true" />
          <div className="hero-glow hero-glow-chrome" aria-hidden="true" />

          <div className="hero-container">
            {/* Left Column: Copy & Actions */}
            <div className="hero-content">
              <div className="hero-badge reveal-1">
                <span className="badge-pulse" aria-hidden="true" />
                <span>B.Tech 2nd Year · Exploring Tech &amp; Creative Code</span>
              </div>

              <h1 className="hero-title reveal-2">
                <span>Curious mind.</span>
                <span>Creative soul.</span>
                <span className="chrome-text">Future builder.</span>
              </h1>

              <p className="hero-intro reveal-3">
                Hi, I&apos;m <strong>Aarya</strong>—a second-year B.Tech student
                learning the craft of programming, web development, and
                interactive design. I enjoy turning curiosity into clean,
                thoughtful digital experiences.
              </p>

              <div className="hero-actions reveal-4">
                <a
                  href="#about"
                  className="btn btn-primary"
                  onClick={(event) => handleNavClick(event, '#about')}
                >
                  <span>Explore My World</span>
                  <span className="btn-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
                <a
                  href="#contact"
                  className="btn btn-secondary"
                  onClick={(event) => handleNavClick(event, '#contact')}
                >
                  Get in Touch
                </a>
              </div>
            </div>

            {/* Right Column: Floating Chrome Centerpiece */}
            <div className="hero-visual reveal-visual" aria-hidden="true">
              <div className="centerpiece-parallax">
                <div className="centerpiece-float">
                  {/* Soft Mint & Silver Aura */}
                  <div className="core-aura" />

                  {/* Orbital Rings */}
                  <div className="orbit orbit-1">
                    <span className="orbit-node orbit-node-mint" />
                  </div>
                  <div className="orbit orbit-2">
                    <span className="orbit-node orbit-node-chrome" />
                  </div>
                  <div className="orbit orbit-3" />

                  {/* Sculptural Chrome Sphere */}
                  <div className="chrome-sphere">
                    <div className="chrome-specular" />
                    <div className="chrome-rim" />
                  </div>

                  {/* Minimal Floating Depth Accents */}
                  <div className="glass-shard shard-1" />
                  <div className="glass-shard shard-2" />
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <a
            href="#about"
            className="scroll-indicator reveal-5"
            aria-label="Scroll down"
            onClick={(event) => handleNavClick(event, '#about')}
          >
            <span className="scroll-line">
              <span className="scroll-dot" />
            </span>
            <span className="scroll-label">SCROLL TO EXPLORE</span>
          </a>
        </section>

        {/* About Me Section */}
        <section
          id="about"
          ref={aboutRef}
          className={`about-section ${aboutVisible ? 'is-visible' : ''}`}
        >
          <div className="section-depth-glow about-depth-glow" aria-hidden="true" />
          <div className="about-container">
            {/* Portrait Column */}
            <div className="about-visual">
              <div className="about-aura" aria-hidden="true" />
              <div className="about-chrome-ring" aria-hidden="true" />
              <div className="about-chrome-dot" aria-hidden="true" />

              <div
                ref={photoFrameRef}
                className="about-photo-frame"
                onPointerMove={handlePhotoMove}
                onPointerLeave={handlePhotoLeave}
              >
                <img
                  src="/aarya.jpg"
                  alt="Portrait of Aarya"
                  className="about-photo"
                />
                <div className="about-photo-sheen" aria-hidden="true" />
              </div>
            </div>

            {/* Introduction Column */}
            <div className="about-content">
              <span className="section-label">01 / A LITTLE ABOUT ME</span>
              <h2 className="about-heading">
                Calm focus, curious mind, and a love for{' '}
                <span className="chrome-text">creative building.</span>
              </h2>

              <p className="about-text">
                I&apos;m Aarya, a second-year B.Tech student who enjoys
                understanding how things work under the hood. I bring a calm,
                steady mindset to solving problems—paired with a creative,
                slightly bubbly curiosity for making ideas come alive on screen.
              </p>

              <p className="about-text">
                Right now, I&apos;m building my core foundation in C, C++,
                Python, HTML, and CSS while learning modern web development. My
                goal is to keep growing as a technologist and eventually craft
                digital experiences that are both thoughtful and meaningful.
              </p>

              <div className="about-details">
                {ABOUT_DETAILS.map((item) => (
                  <div key={item.label} className="about-detail-item">
                    <span className="detail-label">{item.label}</span>
                    <span className="detail-value">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section
          id="skills"
          ref={skillsRef}
          className={`skills-section ${skillsVisible ? 'is-visible' : ''}`}
        >
          <div className="section-depth-glow skills-depth-glow" aria-hidden="true" />
          <div className="skills-container">
            <div className="skills-header">
              <span className="section-label">02 / WHAT I&apos;M EXPLORING</span>
              <h2 className="skills-heading">
                Foundations &amp;{' '}
                <span className="chrome-text">curious explorations.</span>
              </h2>
              <p className="skills-subtitle">
                Still learning every day—strengthening my core programming
                fundamentals while experimenting with web craft and modern AI.
              </p>
            </div>

            <div className="skills-stage">
              {/* Interactive Constellation */}
              <div
                className="skills-constellation"
                role="tablist"
                aria-label="Technologies Aarya is learning"
              >
                <div className="constellation-glow" aria-hidden="true" />

                <svg
                  className="constellation-lines"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {SKILL_CONNECTIONS.map(([fromId, toId]) => {
                    const from = SKILLS_DATA.find((s) => s.id === fromId)
                    const to = SKILLS_DATA.find((s) => s.id === toId)
                    if (!from || !to) return null
                    const isHighlighted =
                      activeSkillId === fromId || activeSkillId === toId
                    return (
                      <line
                        key={`${fromId}-${toId}`}
                        x1={from.pos.x}
                        y1={from.pos.y}
                        x2={to.pos.x}
                        y2={to.pos.y}
                        className={`constellation-line ${isHighlighted ? 'is-active' : ''}`}
                      />
                    )
                  })}
                </svg>

                {SKILLS_DATA.map((skill, index) => {
                  const isActive = skill.id === activeSkillId
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="skill-detail-panel"
                      className={`skill-node ${isActive ? 'is-active' : ''}`}
                      style={{
                        '--nx': `${skill.pos.x}%`,
                        '--ny': `${skill.pos.y}%`,
                        '--float-delay': `${index * 0.45}s`,
                      }}
                      onMouseEnter={() => setActiveSkillId(skill.id)}
                      onFocus={() => setActiveSkillId(skill.id)}
                      onClick={() => setActiveSkillId(skill.id)}
                    >
                      <span className="skill-node-dot" aria-hidden="true" />
                      <span className="skill-node-name">{skill.name}</span>
                    </button>
                  )
                })}
              </div>

              {/* Detail Inspector Panel */}
              <div
                id="skill-detail-panel"
                role="tabpanel"
                className="skill-inspector"
                aria-live="polite"
                onPointerMove={handleInspectorMove}
                onPointerLeave={handleInspectorLeave}
              >
                <div className="inspector-top">
                  <span className="inspector-category">
                    {activeSkill.category}
                  </span>
                  <span className="inspector-status">
                    <span className="status-dot" aria-hidden="true" />
                    {activeSkill.status}
                  </span>
                </div>

                <h3 className="inspector-title">{activeSkill.name}</h3>
                <p className="inspector-summary">{activeSkill.summary}</p>

                <div className="inspector-footer">
                  <span className="inspector-hint">
                    Hover, focus, or tap a node to explore
                  </span>
                  <span className="inspector-index">
                    {String(
                      SKILLS_DATA.findIndex((s) => s.id === activeSkill.id) + 1
                    ).padStart(2, '0')}{' '}
                    / {String(SKILLS_DATA.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section
          id="projects"
          ref={projectsRef}
          className={`projects-section ${projectsVisible ? 'is-visible' : ''}`}
        >
          <div className="section-depth-glow projects-depth-glow" aria-hidden="true" />
          <div className="projects-container">
            <div className="projects-header">
              <span className="section-label">03 // SELECTED WORK</span>
              <h2 className="projects-heading">
                Things I&apos;ve{' '}
                <span className="chrome-text">Been Building</span>
              </h2>
              <p className="projects-subtitle">
                A collection of experiments, ideas, and projects shaping my
                journey in tech.
              </p>
            </div>

            <div className="projects-grid">
              {PROJECTS_DATA.map((project, index) => {
                const isExpanded = expandedProjectId === project.id
                const detailsId = `project-details-${project.id}`

                return (
                <article
                  key={project.id}
                  className={`project-card ${project.featured ? 'is-featured' : ''} ${isExpanded ? 'is-expanded' : ''}`}
                  style={{ '--card-delay': `${index * 0.12}s` }}
                  onPointerMove={handleCardMove}
                  onPointerLeave={handleCardLeave}
                >
                  {/* Visual Header: Genuine Screenshot or Animated Motif */}
                  <div
                    className={`project-visual visual-${project.visual}`}
                    aria-hidden={project.image ? undefined : true}
                  >
                    {project.image && (
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        className="project-screenshot"
                        loading="lazy"
                      />
                    )}
                    {project.visual === 'rag' && (
                      <div className="motif-rag">
                        <svg
                          className="rag-graph-svg"
                          viewBox="0 0 240 130"
                          fill="none"
                        >
                          {/* Chrome knowledge connections */}
                          <path
                            d="M42 32 L126 65 M48 96 L126 65 M198 28 L126 65 M194 100 L126 65"
                            className="rag-edge"
                          />
                          {/* Subtle mint retrieval flow */}
                          <path
                            d="M42 32 L126 65 M48 96 L126 65 M198 28 L126 65 M194 100 L126 65"
                            className="rag-edge-flow"
                          />
                          {/* Outer document/data fragment nodes */}
                          <g className="rag-node rag-node-1">
                            <rect
                              x="24"
                              y="18"
                              width="34"
                              height="24"
                              rx="5"
                              className="rag-frag"
                            />
                            <line x1="30" y1="27" x2="50" y2="27" className="rag-frag-line" />
                            <line x1="30" y1="33" x2="44" y2="33" className="rag-frag-line" />
                          </g>
                          <g className="rag-node rag-node-2">
                            <rect
                              x="28"
                              y="84"
                              width="36"
                              height="24"
                              rx="5"
                              className="rag-frag"
                            />
                            <line x1="34" y1="93" x2="56" y2="93" className="rag-frag-line" />
                            <line x1="34" y1="99" x2="48" y2="99" className="rag-frag-line" />
                          </g>
                          <g className="rag-node rag-node-3">
                            <rect
                              x="182"
                              y="16"
                              width="34"
                              height="24"
                              rx="5"
                              className="rag-frag"
                            />
                            <line x1="188" y1="25" x2="208" y2="25" className="rag-frag-line" />
                            <line x1="188" y1="31" x2="202" y2="31" className="rag-frag-line" />
                          </g>
                          <g className="rag-node rag-node-4">
                            <rect
                              x="178"
                              y="88"
                              width="34"
                              height="24"
                              rx="5"
                              className="rag-frag"
                            />
                            <line x1="184" y1="97" x2="204" y2="97" className="rag-frag-line" />
                            <line x1="184" y1="103" x2="198" y2="103" className="rag-frag-line" />
                          </g>
                          {/* Central AI Retrieval Core */}
                          <circle cx="126" cy="65" r="22" className="rag-core-halo" />
                          <circle cx="126" cy="65" r="14" className="rag-core-ring" />
                          <circle cx="126" cy="65" r="5" className="rag-core-center" />
                        </svg>
                      </div>
                    )}

                    {project.visual === 'chatbot' && (
                      <div className="motif-chat">
                        <div className="chat-shell">
                          <div className="chat-shell-bar">
                            <span className="chat-dots">
                              <i />
                              <i />
                              <i />
                            </span>
                            <span className="chat-shell-label">PROMPT // STREAM</span>
                          </div>
                          <div className="chat-stream">
                            <div className="chat-bubble bubble-left">
                              <span className="bubble-line w-70" />
                              <span className="bubble-line w-45" />
                            </div>
                            <div className="chat-bubble bubble-right">
                              <span className="bubble-line w-80" />
                              <span className="bubble-line w-55" />
                            </div>
                            <div className="chat-typing">
                              <span />
                              <span />
                              <span />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {project.visual === 'enigma' && (
                      <div className="motif-enigma">
                        <div className="enigma-hud-top">
                          <span className="enigma-rec">
                            <i className="enigma-rec-dot" />
                            LISTENING
                          </span>
                          <span className="enigma-hud-code">SIM // 02</span>
                        </div>
                        <div className="enigma-stage">
                          <span className="enigma-tick tick-left" />
                          <div className="enigma-dial">
                            <div className="enigma-ring" />
                            <div className="enigma-ring-inner" />
                            <div className="enigma-bars">
                              <span />
                              <span />
                              <span />
                              <span />
                              <span />
                              <span />
                              <span />
                            </div>
                          </div>
                          <span className="enigma-tick tick-right" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="project-body">
                    <div className="project-meta">
                      <span className="project-category">
                        {project.category}
                      </span>
                      <span className="project-status">
                        <span className="status-dot" aria-hidden="true" />
                        {project.status}
                      </span>
                    </div>

                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-desc">{project.description}</p>

                    <p className="project-contribution">
                      <span className="contribution-label">Role:</span>{' '}
                      {project.contribution}
                    </p>

                    {project.highlights && (
                      <ul
                        className="project-highlights"
                        aria-label={`${project.title} key capabilities`}
                      >
                        {project.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {project.techStack.length > 0 ? (
                      <ul
                        className="project-tags"
                        aria-label={`${project.title} technologies`}
                      >
                        {project.techStack.map((tech) => (
                          <li key={tech} className="project-tag">
                            {tech}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="project-stack-note">
                        Full stack details available in the team repository.
                      </p>
                    )}

                    <div
                      id={detailsId}
                      className={`project-details ${isExpanded ? 'is-open' : ''}`}
                      aria-hidden={!isExpanded}
                    >
                      <div className="project-details-inner">
                        <dl className="project-details-list">
                          {project.details.map((detail) => (
                            <div key={detail.label} className="project-detail-row">
                              <dt className="project-detail-label">
                                {detail.label}
                              </dt>
                              <dd className="project-detail-value">
                                {detail.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>

                    <div className="project-footer">
                      <button
                        type="button"
                        className="project-expand-btn"
                        aria-expanded={isExpanded}
                        aria-controls={detailsId}
                        onClick={() => toggleProjectDetails(project.id)}
                      >
                        <span>
                          {isExpanded ? 'Hide Details' : 'More Details'}
                        </span>
                        <span
                          className={`expand-chevron ${isExpanded ? 'is-open' : ''}`}
                          aria-hidden="true"
                        >
                          ▾
                        </span>
                      </button>

                      <div className="project-actions">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="project-link is-live"
                          >
                            <span>Live Demo</span>
                            <span className="btn-arrow" aria-hidden="true">
                              ↗
                            </span>
                          </a>
                        )}

                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-link"
                        >
                          <span>
                            {project.liveUrl ? 'GitHub' : 'View on GitHub'}
                          </span>
                          <span className="btn-arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          ref={contactRef}
          className={`contact-section ${contactVisible ? 'is-visible' : ''}`}
        >
          <div className="section-depth-glow contact-depth-glow" aria-hidden="true" />
          <div className="contact-container">
            {/* Left: Personal Message & Signal */}
            <div className="contact-info">
              <span className="section-label">04 // CONNECTION</span>
              <h2 className="contact-heading">
                Let&apos;s Make Something{' '}
                <span className="chrome-text">Meaningful.</span>
              </h2>
              <p className="contact-supporting">
                I&apos;m always open to interesting ideas, collaborations, and
                opportunities to learn and build something new.
              </p>
              <p className="contact-note">
                Whether it&apos;s a creative web experiment, an AI idea, or a
                thoughtful conversation about technology—feel free to reach out.
              </p>

              <div className="contact-status-row">
                <div className="contact-status-pill">
                  <span className="badge-pulse" aria-hidden="true" />
                  <span>OPEN TO IDEAS &amp; COLLABORATION</span>
                </div>

                <div className="signal-graphic" aria-hidden="true">
                  <span className="signal-ring signal-ring-1" />
                  <span className="signal-ring signal-ring-2" />
                  <span className="signal-core" />
                </div>
              </div>
            </div>

            {/* Right: Contact Terminal */}
            <div className="contact-terminal">
              <div className="terminal-bar">
                <span className="terminal-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="terminal-title">CONTACT // TERMINAL</span>
              </div>

              <form
                className="contact-form"
                onSubmit={handleContactSubmit}
                noValidate
              >
                {/* Honeypot field for spam protection */}
                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleFormChange}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hp-field"
                  aria-hidden="true"
                />

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="contact-name" className="field-label">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      maxLength={100}
                      value={formData.name}
                      onChange={handleFormChange}
                      placeholder="Your name"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(formErrors.name)}
                      className={`field-input ${formErrors.name ? 'has-error' : ''}`}
                      required
                    />
                    {formErrors.name && (
                      <span className="field-error" role="alert">
                        {formErrors.name}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-email" className="field-label">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      placeholder="you@example.com"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(formErrors.email)}
                      className={`field-input ${formErrors.email ? 'has-error' : ''}`}
                      required
                    />
                    {formErrors.email && (
                      <span className="field-error" role="alert">
                        {formErrors.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-subject" className="field-label">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    autoComplete="off"
                    maxLength={150}
                    value={formData.subject}
                    onChange={handleFormChange}
                    placeholder="Collaboration, project idea, or hello"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(formErrors.subject)}
                    className={`field-input ${formErrors.subject ? 'has-error' : ''}`}
                    required
                  />
                  {formErrors.subject && (
                    <span className="field-error" role="alert">
                      {formErrors.subject}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message" className="field-label">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    autoComplete="off"
                    maxLength={2000}
                    value={formData.message}
                    onChange={handleFormChange}
                    placeholder="Share a bit about what you have in mind..."
                    disabled={isSubmitting}
                    aria-invalid={Boolean(formErrors.message)}
                    className={`field-input field-textarea ${formErrors.message ? 'has-error' : ''}`}
                    required
                  />
                  {formErrors.message && (
                    <span className="field-error" role="alert">
                      {formErrors.message}
                    </span>
                  )}
                </div>

                {submitState.message && (
                  <div
                    className={`form-feedback ${submitState.type === 'success' ? 'is-success' : 'is-error'}`}
                    role="status"
                    aria-live="polite"
                  >
                    {submitState.message}
                  </div>
                )}

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  <span className="btn-arrow" aria-hidden="true">
                    {isSubmitting ? '⋯' : '→'}
                  </span>
                </button>
              </form>

              <div className="terminal-socials">
                {SOCIAL_CHANNELS.map((channel) => (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="terminal-option"
                  >
                    <span className="terminal-icon" aria-hidden="true">
                      {channel.icon === 'linkedin' ? (
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                        </svg>
                      )}
                    </span>

                    <span className="terminal-text">
                      <span className="terminal-label">{channel.label}</span>
                      <span className="terminal-value">{channel.value}</span>
                    </span>

                    <span className="terminal-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand-dot" aria-hidden="true" />
            <span className="footer-name">AARYA</span>
            <span className="footer-tagline">
              Designed &amp; built with curiosity.
            </span>
          </div>

          <div className="footer-right">
            <span className="footer-year">© {CURRENT_YEAR} Aarya</span>
            <a
              href="#top"
              className="back-to-top"
              onClick={(event) => handleNavClick(event, '#top')}
            >
              <span>Back to top</span>
              <span className="top-arrow" aria-hidden="true">
                ↑
              </span>
            </a>
          </div>
        </div>
      </footer>

      <PortfolioAssistant />
    </div>
  )
}

export default App
