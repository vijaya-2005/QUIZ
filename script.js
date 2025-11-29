const questionEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const submitBtn = document.getElementById('submit-btn');
const restartBtn = document.getElementById('restart-btn');
const resultEl = document.getElementById('result');

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;
let answered = false;

// Fetch 5 multiple choice questions from OpenTDB (Category: Computers - 18)
async function fetchQuestions() {
  try {
    const res = await fetch('https://opentdb.com/api.php?amount=5&category=18&type=multiple');
    const data = await res.json();

    questions = data.results.map(q => {
      return {
        question: decodeHTML(q.question),
        correct_answer: decodeHTML(q.correct_answer),
        choices: shuffleArray([
          ...q.incorrect_answers.map(ans => decodeHTML(ans)),
          decodeHTML(q.correct_answer)
        ])
      };
    });

    currentQuestionIndex = 0;
    score = 0;
    selectedAnswer = null;
    answered = false;
    submitBtn.disabled = true;
    submitBtn.style.display = 'inline-block';
    submitBtn.innerText = 'Submit Answer';
    restartBtn.style.display = 'none';
    resultEl.innerText = '';
    loadQuestion();
  } catch (error) {
    questionEl.innerText = 'Failed to load questions. Please refresh.';
    console.error(error);
  }
}

function decodeHTML(html) {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
}

function shuffleArray(array) {
  for(let i = array.length -1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function loadQuestion() {
  selectedAnswer = null;
  answered = false;
  submitBtn.disabled = true;
  submitBtn.innerText = 'Submit Answer';
  resultEl.innerText = '';
  const q = questions[currentQuestionIndex];
  questionEl.innerText = `Q${currentQuestionIndex + 1}. ${q.question}`;
  choicesEl.innerHTML = '';

  q.choices.forEach(choice => {
    const li = document.createElement('li');
    li.innerHTML = `
      <label>
        <input type="radio" name="choice" value="${choice}" />
        ${choice}
      </label>
    `;
    choicesEl.appendChild(li);
  });

  choicesEl.querySelectorAll('input[name="choice"]').forEach(input => {
    input.addEventListener('change', () => {
      if (!answered) {
        selectedAnswer = input.value;
        submitBtn.disabled = false;
      }
    });
  });
}

submitBtn.addEventListener('click', () => {
  if (!selectedAnswer) {
    alert('Please select an answer!');
    return;
  }

  if (!answered) {
    answered = true;
    // Disable all inputs
    choicesEl.querySelectorAll('input[name="choice"]').forEach(input => input.disabled = true);

    const correct = questions[currentQuestionIndex].correct_answer;

    if (selectedAnswer === correct) {
      score++;
      highlightChoice(selectedAnswer, 'green');
      resultEl.innerText = 'Correct! 🎉';
    } else {
      highlightChoice(selectedAnswer, 'red');
      highlightChoice(correct, 'green');
      resultEl.innerText = `Wrong! Correct answer is: ${correct}`;
    }
    submitBtn.innerText = (currentQuestionIndex === questions.length - 1) ? 'See Results' : 'Next Question';

  } else {
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
      loadQuestion();
    } else {
      showResult();
    }
  }
});

function highlightChoice(choiceValue, color) {
  const labels = choicesEl.querySelectorAll('label');
  labels.forEach(label => {
    if (label.textContent.trim() === choiceValue) {
      label.classList.add(color === 'green' ? 'green' : 'red');
    }
  });
}

function showResult() {
  questionEl.innerText = 'Quiz Completed!';
  choicesEl.innerHTML = '';
  submitBtn.style.display = 'none';
  restartBtn.style.display = 'inline-block';
  resultEl.innerText = `Your score is ${score} out of ${questions.length}.`;
}

restartBtn.addEventListener('click', () => {
  fetchQuestions();
});

// Initial load
fetchQuestions();
