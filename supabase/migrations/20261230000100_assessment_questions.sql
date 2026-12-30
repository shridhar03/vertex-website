-- Starter question banks for the assessment. Admins can add more from the assessment admin page.
-- Aptitude: 20 easy, 13 moderate, 7 difficult. Technical: 15 easy, 9 moderate, 6 difficult.
-- Each attempt draws a random set in the configured mix, so students get different papers.
insert into public.assess_questions (test_id, difficulty, prompt, options, correct_index) values
  ('aptitude', 'easy', 'What is 15% of 240?', '["32", "36", "38", "40"]'::jsonb, 1),
  ('aptitude', 'easy', 'A shopkeeper buys an item for ₹400 and sells it for ₹500. What is the profit percentage?', '["20%", "25%", "30%", "100%"]'::jsonb, 1),
  ('aptitude', 'easy', 'Find the next number in the series: 2, 6, 12, 20, 30, ?', '["40", "42", "44", "36"]'::jsonb, 1),
  ('aptitude', 'easy', 'A train covers 180 km in 3 hours. What is its average speed?', '["50 km/h", "54 km/h", "60 km/h", "65 km/h"]'::jsonb, 2),
  ('aptitude', 'easy', 'What is the average of 12, 18, 24 and 30?', '["20", "21", "22", "24"]'::jsonb, 1),
  ('aptitude', 'easy', 'If the ratio of boys to girls in a class is 3 : 2 and there are 40 students, how many girls are there?', '["12", "16", "18", "24"]'::jsonb, 1),
  ('aptitude', 'easy', 'Choose the word most similar in meaning to "RAPID".', '["Slow", "Quick", "Heavy", "Calm"]'::jsonb, 1),
  ('aptitude', 'easy', 'Choose the word opposite in meaning to "ANCIENT".', '["Old", "Historic", "Modern", "Antique"]'::jsonb, 2),
  ('aptitude', 'easy', 'Simple interest on ₹5,000 at 8% per year for 2 years is:', '["₹400", "₹800", "₹1,000", "₹1,600"]'::jsonb, 1),
  ('aptitude', 'easy', 'Find the odd one out: Apple, Mango, Potato, Banana', '["Apple", "Mango", "Potato", "Banana"]'::jsonb, 2),
  ('aptitude', 'easy', 'If CAT is coded as DBU, how is DOG coded?', '["EPH", "EOH", "DPH", "FQI"]'::jsonb, 0),
  ('aptitude', 'easy', 'What is the value of 25² − 15²?', '["100", "250", "400", "500"]'::jsonb, 2),
  ('aptitude', 'easy', 'A number is increased by 20% to give 72. What is the number?', '["56", "57.6", "60", "62"]'::jsonb, 2),
  ('aptitude', 'easy', 'Which fraction is the largest?', '["3/5", "5/8", "2/3", "7/12"]'::jsonb, 2),
  ('aptitude', 'easy', 'If today is Monday, what day will it be after 10 days?', '["Wednesday", "Thursday", "Friday", "Tuesday"]'::jsonb, 1),
  ('aptitude', 'easy', 'Pen is to Write as Knife is to:', '["Sharp", "Cut", "Steel", "Kitchen"]'::jsonb, 1),
  ('aptitude', 'easy', 'What is the LCM of 4, 6 and 8?', '["12", "16", "24", "48"]'::jsonb, 2),
  ('aptitude', 'easy', 'Choose the correctly spelt word.', '["Accomodate", "Acommodate", "Accommodate", "Acomodate"]'::jsonb, 2),
  ('aptitude', 'easy', 'A worker earns ₹600 per day. How much does the worker earn in 3 weeks working 6 days a week?', '["₹10,800", "₹12,600", "₹9,000", "₹10,200"]'::jsonb, 0),
  ('aptitude', 'easy', 'Find the missing number: 3, 9, 27, ?, 243', '["54", "72", "81", "108"]'::jsonb, 2),
  ('aptitude', 'moderate', 'A can finish a job in 12 days and B in 18 days. Working together, how many days will they take?', '["6", "7.2", "7.5", "15"]'::jsonb, 1),
  ('aptitude', 'moderate', 'A train 200 m long passes a pole in 10 seconds. What is its speed?', '["20 km/h", "36 km/h", "72 km/h", "54 km/h"]'::jsonb, 2),
  ('aptitude', 'moderate', 'An item is marked ₹1,200 and sold at a 15% discount. What is the selling price?', '["₹1,000", "₹1,020", "₹1,035", "₹1,080"]'::jsonb, 1),
  ('aptitude', 'moderate', 'The compound interest on ₹10,000 at 10% per year for 2 years (compounded yearly) is:', '["₹2,000", "₹2,100", "₹2,200", "₹1,900"]'::jsonb, 1),
  ('aptitude', 'moderate', 'Pointing to a man, Riya says, "He is the son of my grandfather''s only son." How is the man related to Riya?', '["Cousin", "Brother", "Uncle", "Father"]'::jsonb, 1),
  ('aptitude', 'moderate', 'The average age of 5 friends is 24 years. When a sixth friend joins, the average becomes 25. How old is the sixth friend?', '["25", "28", "30", "31"]'::jsonb, 2),
  ('aptitude', 'moderate', 'In how many ways can the letters of the word "LEVEL" be arranged?', '["20", "30", "60", "120"]'::jsonb, 1),
  ('aptitude', 'moderate', 'Two numbers are in the ratio 5 : 7 and their sum is 96. What is the larger number?', '["40", "48", "56", "60"]'::jsonb, 2),
  ('aptitude', 'moderate', 'A man walks 4 km north, then 3 km east. How far is he from the starting point?', '["5 km", "6 km", "7 km", "1 km"]'::jsonb, 0),
  ('aptitude', 'moderate', 'Find the next term: 1, 4, 9, 16, 25, ?', '["30", "35", "36", "49"]'::jsonb, 2),
  ('aptitude', 'moderate', 'A pipe fills a tank in 6 hours and another empties it in 9 hours. If both are open, how long will it take to fill the empty tank?', '["12 hours", "15 hours", "18 hours", "3.6 hours"]'::jsonb, 2),
  ('aptitude', 'moderate', 'Statements: All coders are thinkers. Some thinkers are artists. Which conclusion definitely follows?', '["All artists are coders", "Some coders are artists", "All coders are thinkers", "No artist is a coder"]'::jsonb, 2),
  ('aptitude', 'moderate', 'The price of petrol rises by 25%. By what percentage must consumption be cut to keep spending the same?', '["20%", "25%", "15%", "30%"]'::jsonb, 0),
  ('aptitude', 'difficult', 'A boat goes 24 km downstream in 2 hours and returns upstream in 3 hours. What is the speed of the stream?', '["1 km/h", "2 km/h", "3 km/h", "4 km/h"]'::jsonb, 1),
  ('aptitude', 'difficult', 'Two dice are thrown together. What is the probability that the sum is 8?', '["1/9", "5/36", "1/6", "7/36"]'::jsonb, 1),
  ('aptitude', 'difficult', 'How many 3-digit numbers are divisible by 7?', '["127", "128", "129", "130"]'::jsonb, 1),
  ('aptitude', 'difficult', 'A sum of money doubles itself in 8 years at simple interest. In how many years will it become four times?', '["16", "24", "32", "20"]'::jsonb, 1),
  ('aptitude', 'difficult', 'At what time between 3 and 4 o''clock are the hands of a clock together?', '["3:15", "3:16 4/11", "3:17 3/11", "3:16"]'::jsonb, 1),
  ('aptitude', 'difficult', 'A, B and C can do a work in 10, 12 and 15 days respectively. They start together, but A leaves after 2 days. In how many more days will B and C finish the remaining work?', '["3 1/3", "4", "5", "6"]'::jsonb, 0),
  ('aptitude', 'difficult', 'A committee of 3 is to be chosen from 5 men and 4 women so that it has at least one woman. In how many ways can this be done?', '["74", "80", "84", "70"]'::jsonb, 0),
  ('technical', 'easy', 'Which data structure works on the First In, First Out (FIFO) principle?', '["Stack", "Queue", "Tree", "Graph"]'::jsonb, 1),
  ('technical', 'easy', 'What is the output of print(2 ** 3) in Python?', '["6", "8", "9", "5"]'::jsonb, 1),
  ('technical', 'easy', 'Which keyword is used to inherit a class in Java?', '["implements", "extends", "inherits", "super"]'::jsonb, 1),
  ('technical', 'easy', 'Which SQL statement is used to fetch data from a table?', '["GET", "FETCH", "SELECT", "READ"]'::jsonb, 2),
  ('technical', 'easy', 'What does HTML stand for?', '["Hyper Text Markup Language", "High Transfer Machine Language", "Hyperlink Text Making Language", "Home Tool Markup Language"]'::jsonb, 0),
  ('technical', 'easy', 'Which of these is NOT a Python data type?', '["list", "tuple", "dict", "array list"]'::jsonb, 3),
  ('technical', 'easy', 'What is the index of the first element of an array in Java?', '["0", "1", "-1", "Depends on the array"]'::jsonb, 0),
  ('technical', 'easy', 'Which HTTP method is normally used to submit form data that creates a new resource?', '["GET", "POST", "DELETE", "HEAD"]'::jsonb, 1),
  ('technical', 'easy', 'Which symbol starts a single-line comment in Python?', '["//", "#", "/*", "--"]'::jsonb, 1),
  ('technical', 'easy', 'In OOP, bundling data and the methods that work on it into one unit is called:', '["Inheritance", "Polymorphism", "Encapsulation", "Abstraction"]'::jsonb, 2),
  ('technical', 'easy', 'Which CSS property changes the text colour of an element?', '["font-color", "text-color", "color", "foreground"]'::jsonb, 2),
  ('technical', 'easy', 'What is the binary representation of the decimal number 10?', '["1010", "1001", "1100", "0110"]'::jsonb, 0),
  ('technical', 'easy', 'Which command shows the commit history in Git?', '["git status", "git log", "git show-all", "git history"]'::jsonb, 1),
  ('technical', 'easy', 'Which SQL constraint makes sure a column cannot have duplicate values?', '["NOT NULL", "UNIQUE", "DEFAULT", "CHECK"]'::jsonb, 1),
  ('technical', 'easy', 'What will len("Vertex") return in Python?', '["5", "6", "7", "Error"]'::jsonb, 1),
  ('technical', 'moderate', 'What is the time complexity of binary search on a sorted array of n elements?', '["O(n)", "O(log n)", "O(n log n)", "O(1)"]'::jsonb, 1),
  ('technical', 'moderate', 'What is the output of this Python code?

nums = [1, 2, 3]
nums.append([4, 5])
print(len(nums))', '["3", "4", "5", "Error"]'::jsonb, 1),
  ('technical', 'moderate', 'In Java, which statement about String is true?', '["String objects are mutable", "String objects are immutable", "String is a primitive type", "Strings cannot be compared"]'::jsonb, 1),
  ('technical', 'moderate', 'Which SQL clause filters groups created by GROUP BY?', '["WHERE", "HAVING", "ORDER BY", "LIMIT"]'::jsonb, 1),
  ('technical', 'moderate', 'Which HTTP status code means "Not Found"?', '["200", "301", "404", "500"]'::jsonb, 2),
  ('technical', 'moderate', 'What is the output of this Python code?

x = [i * i for i in range(4)]
print(x)', '["[1, 4, 9, 16]", "[0, 1, 4, 9]", "[0, 1, 2, 3]", "[0, 2, 4, 6]"]'::jsonb, 1),
  ('technical', 'moderate', 'Which normal form removes partial dependency on a composite primary key?', '["1NF", "2NF", "3NF", "BCNF"]'::jsonb, 1),
  ('technical', 'moderate', 'In Java, what happens when a method is declared final?', '["It cannot be overloaded", "It cannot be overridden in a subclass", "It must be static", "It cannot return a value"]'::jsonb, 1),
  ('technical', 'moderate', 'Which data structure is used to implement recursion internally?', '["Queue", "Heap", "Stack", "Linked list"]'::jsonb, 2),
  ('technical', 'difficult', 'What is the output of this Python code?

def add(item, box=[]):
    box.append(item)
    return box

add(1)
print(add(2))', '["[2]", "[1, 2]", "[1]", "Error"]'::jsonb, 1),
  ('technical', 'difficult', 'What is the worst-case time complexity of quicksort?', '["O(n log n)", "O(n)", "O(n²)", "O(log n)"]'::jsonb, 2),
  ('technical', 'difficult', 'What does this Java code print?

String a = new String("hi");
String b = new String("hi");
System.out.println((a == b) + " " + a.equals(b));', '["true true", "false true", "true false", "false false"]'::jsonb, 1),
  ('technical', 'difficult', 'A table has columns (id, dept, salary). Which query returns the second-highest distinct salary?', '["SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)", "SELECT salary FROM emp ORDER BY salary LIMIT 2", "SELECT MAX(salary) - 1 FROM emp", "SELECT salary FROM emp WHERE salary = 2"]'::jsonb, 0),
  ('technical', 'difficult', 'Which property of a database transaction guarantees that committed changes survive a crash?', '["Atomicity", "Consistency", "Isolation", "Durability"]'::jsonb, 3),
  ('technical', 'difficult', 'What is the output of this Python code?

a = [1, 2, 3]
b = a
b += [4]
print(a)', '["[1, 2, 3]", "[1, 2, 3, 4]", "[4]", "Error"]'::jsonb, 1);
