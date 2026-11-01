USE library_db;

INSERT INTO books (title, author, category, description, total_copies, available_copies) VALUES
('Clean Code', 'Robert C. Martin', 'Programming', 'A handbook of practical techniques for writing readable, maintainable code.', 3, 3),
('Introduction to Algorithms', 'Thomas H. Cormen', 'Computer Science', 'A comprehensive textbook on algorithms and their analysis.', 2, 2),
('Computer Networking: A Top-Down Approach', 'James F. Kurose', 'Networking', 'An introduction to computer networks, built layer by layer.', 4, 4),
('The Art of Deception', 'Kevin D. Mitnick', 'Cybersecurity', 'A look at social engineering and how people become the weakest link.', 1, 1),
('Good Omens', 'Neil Gaiman and Terry Pratchett', 'Comedy', 'An angel and a demon team up to prevent the end of the world.', 3, 3),
('The Hitchhiker''s Guide to the Galaxy', 'Douglas Adams', 'Comedy', 'A hapless human is swept off Earth on a absurd journey through space.', 2, 2),
('A Brief History of Time', 'Stephen Hawking', 'Science', 'An accessible tour of black holes, the Big Bang, and the nature of time.', 2, 2),
('Dracula', 'Bram Stoker', 'Horror', 'The classic tale of a vampire count and the people who hunt him.', 2, 2),
('Frankenstein', 'Mary Shelley', 'Horror', 'A scientist creates life and must face the consequences.', 2, 2),
('The Shining', 'Stephen King', 'Horror', 'A family spends a winter in an isolated hotel with a terrifying past.', 3, 3),
('To Kill a Mockingbird', 'Harper Lee', 'Drama', 'A young girl watches her father defend an innocent man in a prejudiced town.', 3, 3),
('The Great Gatsby', 'F. Scott Fitzgerald', 'Drama', 'A mysterious millionaire and the dream he chases in 1920s America.', 2, 2);

INSERT INTO books (title, author, category, description, total_copies, available_copies) VALUES
('Introduction to Python: Lecture Notes', 'Library Education Team', 'Learning Resource', 'Printed lecture notes covering Python basics for beginners.', 5, 5),
('Network Security Lab Workbook', 'Library Education Team', 'Learning Resource', 'A workbook of hands-on exercises on firewalls and packet analysis.', 3, 3),
('Calculus Revision Video Series', 'Library Education Team', 'Learning Resource', 'A DVD set of recorded revision lectures on calculus.', 2, 2);