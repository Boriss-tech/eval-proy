const slides = Array.from(document.querySelectorAll('.slide'))
const counter = document.getElementById('slideCounter')
const dotsWrap = document.getElementById('dots')
const prevBtn = document.getElementById('prevBtn')
const nextBtn = document.getElementById('nextBtn')

let index = 0

const dots = slides.map((slide, i) => {
  const dot = document.createElement('button')
  dot.type = 'button'
  dot.className = 'dot'
  dot.ariaLabel = `Ir a diapositiva ${i + 1}: ${slide.dataset.title || ''}`
  dot.addEventListener('click', () => goTo(i))
  dotsWrap.appendChild(dot)
  return dot
})

function formatSlideNumber(value) {
  return String(value).padStart(2, '0')
}

function update() {
  slides.forEach((slide, i) => slide.classList.toggle('active', i === index))
  dots.forEach((dot, i) => dot.classList.toggle('active', i === index))

  const current = formatSlideNumber(index + 1)
  const total = formatSlideNumber(slides.length)
  counter.textContent = `${current} / ${total}`

  prevBtn.disabled = index === 0
  nextBtn.disabled = index === slides.length - 1

  const title = slides[index]?.dataset.title || 'Presentacion'
  document.title = `${title} - Eval Proy`
}

function goTo(nextIndex) {
  if (nextIndex < 0 || nextIndex >= slides.length) {
    return
  }
  index = nextIndex
  update()
}

function goNext() {
  goTo(index + 1)
}

function goPrev() {
  goTo(index - 1)
}

prevBtn.addEventListener('click', goPrev)
nextBtn.addEventListener('click', goNext)

document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight' || event.key === 'PageDown') {
    event.preventDefault()
    goNext()
  }

  if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault()
    goPrev()
  }

  if (event.key.toLowerCase() === 'home') {
    event.preventDefault()
    goTo(0)
  }

  if (event.key.toLowerCase() === 'end') {
    event.preventDefault()
    goTo(slides.length - 1)
  }
})

update()
