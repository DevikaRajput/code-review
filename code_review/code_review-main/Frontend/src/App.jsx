import { useEffect, useState } from 'react'
import 'prismjs/themes/prism-tomorrow.css'
import Editor from 'react-simple-code-editor'
import prism from 'prismjs'
import Markdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import axios from 'axios'
import './App.css'

function App() {
  const [code, setCode] = useState(`function sum(a, b) {
  const total = a + b
  return total
}`)
  const [review, setReview] = useState('')
  const [isReviewing, setIsReviewing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    prism.highlightAll()
  }, [])

  const lineCount = code.split('\n').length
  const charCount = code.length

  async function reviewCode() {
    setIsReviewing(true)
    setError('')

    try {
      const response = await axios.post(import.meta.env.VITE_API_URL || 'http://localhost:3000/ai/get-review', { code })
      setReview(response.data)
    } catch {
      setError('Could not fetch review. Make sure the backend server is running on port 3000.')
    } finally {
      setIsReviewing(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">AI code reviewer</span>
          <h1>Stop guessing. Start shipping.</h1>
          <p>
            Paste code, run a review, and read the response in a cleaner workspace with
            better contrast, better rhythm, and a more premium interface.
          </p>
        </div>

        <div className="hero-stats" aria-label="Code metrics">
          <div className="stat-card">
            <span className="stat-value">{lineCount}</span>
            <span className="stat-label">Lines</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{charCount}</span>
            <span className="stat-label">Characters</span>
          </div>
        </div>
      </section>

      <section className="workspace">
        <div className="panel panel-editor">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Input</p>
              <h2>Code editor</h2>
            </div>
            <button
              type="button"
              className="review-button"
              onClick={reviewCode}
              disabled={isReviewing}
            >
              {isReviewing ? 'Reviewing...' : 'Run Review'}
            </button>
          </div>

          <div className="editor-meta">
            <span>JavaScript</span>
            <span>Syntax highlighting active</span>
          </div>

          <div className="editor-surface">
            <Editor
              value={code}
              onValueChange={(nextCode) => setCode(nextCode)}
              highlight={(input) => prism.highlight(input, prism.languages.javascript, 'javascript')}
              padding={24}
              style={{
                fontFamily: '"IBM Plex Mono", "Fira Code", monospace',
                fontSize: 15,
                minHeight: '100%',
              }}
            />
          </div>
        </div>

        <div className="panel panel-output">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Output</p>
              <h2>Review notes</h2>
            </div>
          </div>

          {error ? <div className="message-card error-message">{error}</div> : null}

          {!error && !review && !isReviewing ? (
            <div className="message-card empty-state">
              <span className="empty-badge">Ready</span>
              <h3>No review yet</h3>
              <p>
                Run a review to get feedback on readability, bugs, structure, and possible
                improvements.
              </p>
            </div>
          ) : null}

          {isReviewing ? (
            <div className="message-card loading-state">
              <div className="pulse-dot" />
              <p>Analyzing your code and preparing the review...</p>
            </div>
          ) : null}

          {review && !isReviewing ? (
            <div className="markdown-body">
              <Markdown rehypePlugins={[rehypeHighlight]}>{review}</Markdown>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  )
}

export default App
