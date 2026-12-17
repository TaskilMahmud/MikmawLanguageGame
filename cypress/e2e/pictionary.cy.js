const BASE = '/MikmawLanguageGame/'
// Matches REQ-05 in the STPP: first question within 2 seconds.
const MAX_FIRST_QUESTION_MS = 2000

function openGame1Landing() {
  cy.visit(BASE)
  cy.contains('button', 'PLAY').click()
  cy.get('a[aria-label="Play Pictionary Game"]').click()
  cy.location('href').should('include', '/game1')
  cy.contains('h2', 'Pjila').should('be.visible')
  cy.get('.game1-landing__play').should('be.visible')
}

function startGame1() {
  openGame1Landing()
  cy.get('.game1-landing__play').click()
  cy.get('.answer-button').should('have.length', 3)
}

// Cypress cannot hear audio, so replace play() with a fake we can inspect.
// It must return a promise because the game calls audio.play().catch(...)
function stubAudio() {
  cy.window().then((win) => {
    cy.stub(win.HTMLMediaElement.prototype, 'play').as('play').resolves()
  })
}

function answer(text) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return cy.contains('.answer-button', new RegExp(`^${escaped}$`))
}

describe('Navigation', () => {
  it('Home shows the title and PLAY opens the menu with two game cards', () => {
    cy.visit(BASE)
    cy.get('.home-title').invoke('attr', 'aria-label').should('contain', 'Language Games')
    cy.contains('button', 'PLAY').click()
    cy.location('href').should('include', '/menu')
    cy.get('nav[aria-label="Choose a game"] a').should('have.length', 2)
  })

  it('Menu opens the Pictionary landing page', () => {
    cy.visit(BASE)
    cy.contains('button', 'PLAY').click()
    cy.get('a[aria-label="Play Pictionary Game"]').click()
    cy.location('href').should('include', '/game1')
    cy.contains('h2', 'Pjila').should('be.visible')
  })

  it('Menu opens the Goat Island game', () => {
    cy.visit(BASE)
    cy.contains('button', 'PLAY').click()
    cy.get('a[aria-label="Play Goat Island Game"]').click()
    cy.location('href').should('include', '/game2')
  })
})

describe('Pictionary (Game 1)', () => {
  // REQ-05
  it(`shows the first question within ${MAX_FIRST_QUESTION_MS} ms of pressing Play`, () => {
    openGame1Landing()
    cy.get('.game1-landing__play').then(($play) => {
      const start = Date.now() // taken here, right before the click
      cy.wrap($play).click()
      cy.get('.game1-image[data-image-loaded]', { timeout: MAX_FIRST_QUESTION_MS }).should('exist')
      cy.get('.answer-button').should('have.length', 3).then(() => {
        const elapsed = Date.now() - start
        cy.log(`First question ready in ${elapsed} ms`)
        expect(elapsed).to.be.lessThan(MAX_FIRST_QUESTION_MS)
      })
    })
  })

  // REQ-01
  it('shows exactly three answer choices on the first question', () => {
    startGame1()
    cy.get('.answer-button').should('have.length', 3)
  })

  // REQ-03
  it('incorrect answer shows "Not quite! Try again!" and does not unlock Next', () => {
    startGame1()
    stubAudio()
    answer("ki'l").click()
    cy.contains('Not quite! Try again!', { timeout: 1000 }).should('be.visible')
    cy.contains('button', 'Next Question').should('not.exist')
    cy.get('@play').its('firstCall.thisValue.src').should('include', 'tryagain.mp3')
  })

  // REQ-02
  it('correct answer shows feedback, locks the choices and awards a star', () => {
    startGame1()
    stubAudio()
    answer("ni'n").click()
    cy.contains('Correct! Great job!', { timeout: 1000 }).should('be.visible')
    cy.get('.question-text').should('contain', "Ni'n na l'nu")
    cy.get('.game1-correct-word').should('contain', "Ni'n")
    cy.get('.answer-button:enabled').should('not.exist')
    cy.get('[aria-label="1 of 3 stars earned"]').should('exist')
    cy.contains('button', 'Next Question').should('be.visible')
    cy.get('@play').its('firstCall.thisValue.src').should('include', 'congratulatory.mp3')
  })

  it('speaker button plays the audio for that word', () => {
    startGame1()
    stubAudio()
    cy.get('button[aria-label="Hear ni\'n"]').click()
    cy.get('@play').should('have.been.calledOnce')
    cy.get('@play').its('firstCall.thisValue.src').should('include', 'w5-I.mp3')
  })

  it('dictionary opens, flips a card to the picture and sentence, and closes', () => {
    startGame1()
    stubAudio()
    cy.get('button[aria-label="Open dictionary"]').click()
    cy.get('.dict-panel').should('be.visible')
    cy.get('.dict-card').should('have.length', 3)
    cy.get('.dict-card').first().find('.dict-front').should('contain.text', "ni'n").and('contain.text', '(I)')
    cy.get('.dict-card').first().click().should('have.class', 'is-flipped')
    cy.get('.dict-card').first().find('.dict-sentence').should('contain.text', "Ni'n na l'nu")
    cy.get('.dict-close').click()
    cy.get('.dict-panel').should('not.exist')
  })

  it('finishing the first month shows the completion screen', () => {
    startGame1()
    stubAudio()
    const rounds = [
      ["ni'n", 'Next Question'],
      ["ki'l", 'Next Question'],
      ['teluisi', 'Finish Game'],
    ]
    rounds.forEach(([text, nextLabel]) => {
      answer(text).click()
      cy.contains('button', nextLabel).click()
    })
    cy.get('#game1-complete-title').should('contain', 'Complete!')
    cy.contains('button', 'Play Again').should('be.visible')
  })

  // REQ-04
  it('landing page shows 1 of 3 stars for the first month after a correct answer', () => {
    startGame1()
    stubAudio()
    answer("ni'n").click()
    cy.contains('button', "Apatl'ga't").click()
    cy.location('href').should('include', '/game1')
    cy.get('.game1-landing__month-list [role="img"]')
      .first()
      .should('have.attr', 'aria-label')
      .and('match', /1 of 3 stars/)
  })
})
