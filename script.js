var randomNumber = Math.floor(Math.random() * 100) + 1;
var guessInput = document.getElementById('guessInput');
var guessButton = document.getElementById('guessButton');
var result = document.getElementById('result');
var attempts = 0;

function checkGuess() {
  var userGuess = parseInt(guessInput.value);
  
  if (isNaN(userGuess) || userGuess < 1 || userGuess > 100) {
    result.textContent = 'Please enter a valid number between 1 and 100.';
    result.style.color = 'red';
    return;
  }
  
  attempts++;
  
  if (userGuess === randomNumber) {
    result.textContent = 'Congratulations! You guessed the correct number in ' + attempts + ' attempts.';
    result.style.color = 'green';
    guessInput.disabled = true;
    guessButton.disabled = true;
  } else if (userGuess < randomNumber) {
    result.textContent = 'Too low! Try again.';
    result.style.color = 'red';
  } else {
    result.textContent = 'Too high! Try again.';
    result.style.color = 'red';
  }
  
  guessInput.value = '';
  guessInput.focus();
}

guessButton.addEventListener('click', checkGuess);
