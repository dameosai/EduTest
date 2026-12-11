"""
EDUTEST Exam Generator & Question Bank Engine
Provides syllabus-aligned question generation for Classes 9, 10, 11 (1st Year), and 12 (2nd Year).
Supports Chapterwise, Half Book (1st/2nd half), and Full Book exam formats.
"""

from typing import Dict, Any, List, cast

CLASSES = ["Class 9", "Class 10", "1st Year", "2nd Year"]

SUBJECTS = [
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "Computer Science",
    "English",
]

CHAPTERS_MAP = {
    "Physics": [
        "Chapter 1: Physical Quantities & Measurements",
        "Chapter 2: Kinematics",
        "Chapter 3: Dynamics & Laws of Motion",
        "Chapter 4: Turning Effect of Forces",
        "Chapter 5: Gravitation",
        "Chapter 6: Work & Energy",
        "Chapter 7: Properties of Matter",
        "Chapter 8: Thermal Properties of Matter",
        "Chapter 9: Transfer of Heat",
        "Chapter 10: Electrostatics & Circuits",
    ],
    "Chemistry": [
        "Chapter 1: Fundamentals of Chemistry",
        "Chapter 2: Structure of Atoms",
        "Chapter 3: Periodic Table & Periodicity",
        "Chapter 4: Structure of Molecules",
        "Chapter 5: Physical States of Matter",
        "Chapter 6: Solutions & Solubility",
        "Chapter 7: Electrochemistry",
        "Chapter 8: Chemical Reactivity",
        "Chapter 9: Organic Compounds",
        "Chapter 10: Environmental Chemistry",
    ],
    "Biology": [
        "Chapter 1: Introduction to Biology",
        "Chapter 2: Solving a Biological Problem",
        "Chapter 3: Biodiversity",
        "Chapter 4: Cells and Tissues",
        "Chapter 5: Cell Cycle & Mitosis",
        "Chapter 6: Enzymes & Bioenergetics",
        "Chapter 7: Nutrition & Digestion",
        "Chapter 8: Transport in Plants and Animals",
        "Chapter 9: Gaseous Exchange",
        "Chapter 10: Homeostasis",
    ],
    "Mathematics": [
        "Chapter 1: Matrices and Determinants",
        "Chapter 2: Real and Complex Numbers",
        "Chapter 3: Logarithms",
        "Chapter 4: Algebraic Expressions & Formulas",
        "Chapter 5: Factorization",
        "Chapter 6: Algebraic Manipulation",
        "Chapter 7: Linear Equations & Inequalities",
        "Chapter 8: Linear Graphs & Applications",
        "Chapter 9: Introduction to Coordinate Geometry",
        "Chapter 10: Trigonometric Ratios & Identities",
    ],
    "Computer Science": [
        "Chapter 1: Fundamentals of Computer",
        "Chapter 2: Fundamentals of Operating System",
        "Chapter 3: Office Automation & Productivity Tools",
        "Chapter 4: Data Communication & Computer Networks",
        "Chapter 5: Computer Security and Ethics",
        "Chapter 6: Problem Solving & Algorithms",
        "Chapter 7: Introduction to Programming (C/Python)",
        "Chapter 8: Control Structures & Loops",
        "Chapter 9: Functions and Modular Programming",
        "Chapter 10: Web Development & HTML/CSS",
    ],
    "English": [
        "Chapter 1: The Saviour of Mankind",
        "Chapter 2: Patriotism & Civic Responsibility",
        "Chapter 3: Media and Its Impact",
        "Chapter 4: Hazrat Asma (R.A)",
        "Chapter 5: Daffodils (Poem Analysis)",
        "Chapter 6: The Quaid's Vision and Pakistan",
        "Chapter 7: Sultan Ahmad Mosque",
        "Chapter 8: Stopping by Woods (Poem)",
        "Chapter 9: All is Not Lost",
        "Chapter 10: Drug Addiction & Prevention",
    ],
}

# Curated High-Yield Question Bank
QUESTION_BANK: Dict[str, Dict[str, List[Any]]] = {
    "Physics": {
        "mcqs": [
            {
                "question": "Which of the following is a derived quantity?",
                "options": ["Mass", "Length", "Velocity", "Electric current"],
                "answer": "Velocity",
            },
            {
                "question": "The rate of change of momentum of a body is equal to:",
                "options": ["Applied force", "Torque", "Inertia", "Acceleration"],
                "answer": "Applied force",
            },
            {
                "question": "Value of 'g' at the surface of Earth is approximately:",
                "options": ["9.8 m/s²", "1.6 m/s²", "11.2 m/s²", "0 m/s²"],
                "answer": "9.8 m/s²",
            },
            {
                "question": "One horsepower (1 hp) is equal to:",
                "options": ["746 Watts", "1000 Watts", "500 Watts", "850 Watts"],
                "answer": "746 Watts",
            },
            {
                "question": "In solids, heat is transferred mainly by:",
                "options": ["Conduction", "Convection", "Radiation", "Absorption"],
                "answer": "Conduction",
            },
            {
                "question": "The turning effect of a force is called:",
                "options": ["Torque", "Momentum", "Pressure", "Work"],
                "answer": "Torque",
            },
            {
                "question": "According to Hooke's law, stress is directly proportional to:",
                "options": ["Strain", "Pressure", "Temperature", "Density"],
                "answer": "Strain",
            },
            {
                "question": "The unit of work in SI system is:",
                "options": ["Joule", "Newton", "Pascal", "Watt"],
                "answer": "Joule",
            },
            {
                "question": "Which instrument is used to measure potential difference?",
                "options": ["Voltmeter", "Ammeter", "Galvanometer", "Ohmmeter"],
                "answer": "Voltmeter",
            },
            {
                "question": "The product of mass and velocity of a body is known as:",
                "options": ["Momentum", "Force", "Impulse", "Energy"],
                "answer": "Momentum",
            },
            {
                "question": "Newton's second law of motion gives the measure of:",
                "options": ["Force", "Inertia", "Velocity", "Work"],
                "answer": "Force",
            },
            {
                "question": "Density of water is maximum at:",
                "options": ["4°C", "0°C", "100°C", "-4°C"],
                "answer": "4°C",
            },
        ],
        "short": [
            "Define inertia and state its relation with mass.",
            "State Newton's Third Law of Motion with two daily life examples.",
            "Differentiate between scalar and vector quantities with examples.",
            "What is meant by center of gravity of a body?",
            "State Pascal's principle and mention one of its industrial applications.",
            "Define power and derive its SI unit in terms of base units.",
            "What is the difference between heat and temperature?",
            "State the law of conservation of momentum.",
            "Define work. Under what conditions is work done equal to zero?",
            "Why do rolling wheels experience less friction than sliding wheels?",
        ],
        "long": [
            "State and prove the Law of Conservation of Energy for a freely falling body.",
            "Derive the second equation of motion (S = vit + 1/2at²) using speed-time graph.",
            "State Newton's Law of Universal Gravitation and determine the mass of the Earth using it.",
            "Explain the working of a hydraulic lift based on Pascal's principle with a labeled diagram.",
            "Define equilibrium and describe the two conditions of equilibrium in detail.",
        ],
    },
    "Chemistry": {
        "mcqs": [
            {
                "question": "The number of moles in 90g of water (H₂O) is:",
                "options": ["5", "4", "3", "2"],
                "answer": "5",
            },
            {
                "question": "Which of the following elements has the highest electronegativity?",
                "options": ["Fluorine", "Chlorine", "Oxygen", "Nitrogen"],
                "answer": "Fluorine",
            },
            {
                "question": "The bond formed by the mutual sharing of electrons is called:",
                "options": ["Covalent bond", "Ionic bond", "Coordinate covalent bond", "Hydrogen bond"],
                "answer": "Covalent bond",
            },
            {
                "question": "According to Rutherford's model, the nucleus of an atom consists of:",
                "options": ["Protons and Neutrons", "Only Electrons", "Only Protons", "Electrons and Neutrons"],
                "answer": "Protons and Neutrons",
            },
            {
                "question": "Which gas law states that volume is directly proportional to temperature at constant pressure?",
                "options": ["Charles's Law", "Boyle's Law", "Avogadro's Law", "Dalton's Law"],
                "answer": "Charles's Law",
            },
            {
                "question": "A solution that cannot dissolve any more solute at a given temperature is:",
                "options": ["Saturated", "Unsaturated", "Supersaturated", "Dilute"],
                "answer": "Saturated",
            },
            {
                "question": "The oxidation state of Oxygen in H₂O is:",
                "options": ["-2", "+2", "-1", "+1"],
                "answer": "-2",
            },
            {
                "question": "Which halogen is a liquid at room temperature?",
                "options": ["Bromine", "Iodine", "Chlorine", "Fluorine"],
                "answer": "Bromine",
            },
            {
                "question": "Molarity is defined as number of moles of solute dissolved in:",
                "options": ["1 dm³ of solution", "1 kg of solvent", "100 g of solution", "1000 g of solvent"],
                "answer": "1 dm³ of solution",
            },
            {
                "question": "The formula of Rust is:",
                "options": ["Fe₂O₃·nH₂O", "FeSO₄·7H₂O", "Fe(OH)₃", "FeO"],
                "answer": "Fe₂O₃·nH₂O",
            },
        ],
        "short": [
            "Differentiate between an atom and an ion with suitable examples.",
            "State Bohr's atomic theory postulates regarding energy levels.",
            "Why do noble gases exhibit very low chemical reactivity?",
            "Define electronegativity and describe its periodic trend across a period.",
            "Differentiate between homogeneous and heterogeneous solutions.",
            "Explain the difference between oxidation and reduction in terms of electron transfer.",
            "State Boyle's Law and write its mathematical equation.",
            "What is an empirical formula? How does it differ from a molecular formula?",
            "Why is water considered a universal polar solvent?",
            "List two major methods for preventing the corrosion of iron.",
        ],
        "long": [
            "Explain Rutherford's gold foil experiment. Write its observations and defects in detail.",
            "Describe the formation of ionic and covalent bonds with two examples of each.",
            "State Charles's Law. Verify it experimentally and draw the volume-temperature graph.",
            "Define molarity. Explain how to prepare 100 cm³ of 0.1 M standard solution of NaOH.",
            "Explain the process of electroplating of copper onto an iron strip with a labeled diagram.",
        ],
    },
    "Mathematics": {
        "mcqs": [
            {
                "question": "The determinant of matrix [ [2, 3], [1, 4] ] is:",
                "options": ["5", "8", "11", "-5"],
                "answer": "5",
            },
            {
                "question": "If log₁₀(x) = 2, then the value of x is:",
                "options": ["100", "20", "10", "1"],
                "answer": "100",
            },
            {
                "question": "The conjugate of complex number (3 - 4i) is:",
                "options": ["3 + 4i", "-3 - 4i", "-3 + 4i", "4 - 3i"],
                "answer": "3 + 4i",
            },
            {
                "question": "The formula for (a + b)³ is:",
                "options": ["a³ + 3ab(a + b) + b³", "a³ - 3ab(a - b) - b³", "a³ + b³", "a³ + 2ab + b³"],
                "answer": "a³ + 3ab(a + b) + b³",
            },
            {
                "question": "If sin(θ) = 1/2, then angle θ in the first quadrant is:",
                "options": ["30°", "45°", "60°", "90°"],
                "answer": "30°",
            },
            {
                "question": "The distance between points (0, 0) and (3, 4) is:",
                "options": ["5", "7", "25", "1"],
                "answer": "5",
            },
            {
                "question": "A matrix with only one column is called:",
                "options": ["Column matrix", "Row matrix", "Square matrix", "Null matrix"],
                "answer": "Column matrix",
            },
            {
                "question": "The solution of equation 2x - 5 = 11 is:",
                "options": ["8", "6", "16", "3"],
                "answer": "8",
            },
            {
                "question": "Value of sin²(θ) + cos²(θ) is always equal to:",
                "options": ["1", "0", "-1", "2"],
                "answer": "1",
            },
            {
                "question": "The degree of a linear equation in one variable is:",
                "options": ["1", "2", "0", "3"],
                "answer": "1",
            },
        ],
        "short": [
            "Find the determinant and inverse of matrix A = [ [3, 2], [1, 4] ].",
            "Express the complex number (2 + 3i) / (1 - i) in standard a + bi form.",
            "Simplify using laws of logarithms: log(sqrt(15) * 8^3 / 27).",
            "Factorize the polynomial: x³ - 8y³.",
            "Solve the linear inequality: 3x - 4 < 5x + 6, where x ∈ R.",
            "Find the distance between the points A(2, -3) and B(6, 0).",
            "If sin(θ) = 3/5, find the values of cos(θ) and tan(θ) for an acute angle θ.",
            "Evaluate without calculator: (x + y)² - (x - y)².",
            "Find the midpoint of the line segment joining P(-2, 5) and Q(4, -1).",
            "Solve by substitution method: x + y = 7 and 2x - y = 8.",
        ],
        "long": [
            "Solve the following system of linear equations using Cramer's Rule: 2x - y = 5 and 3x + 2y = 11.",
            "Prove that: (sin θ / (1 + cos θ)) + ((1 + cos θ) / sin θ) = 2 cosec θ.",
            "Find the value of a³ + b³ when a + b = 5 and ab = 6.",
            "Use logarithms to evaluate the expression: (25.75 * 0.456) / (3.142 * sqrt(16.5)).",
            "Show that points A(1, 2), B(4, 6), and C(1, 10) form an isosceles triangle.",
        ],
    },
}


def get_curated_or_generated_questions(subject: str, q_type: str, count: int, topic: str = "") -> List[Any]:
    subj_data = QUESTION_BANK.get(subject, QUESTION_BANK["Physics"])
    pool = subj_data.get(q_type, [])

    results: List[Any] = []
    if pool:
        # Sample or cycle with variations
        for i in range(count):
            base_item = pool[i % len(pool)]
            if isinstance(base_item, dict):
                # MCQ
                item_copy: Dict[str, Any] = cast(Dict[str, Any], base_item).copy()
                item_copy["id"] = f"mcq_{i+1}"
                results.append(item_copy)
            else:
                # Text Question
                results.append({
                    "id": f"{q_type}_{i+1}",
                    "question": f"{base_item}" if i < len(pool) else f"[Q{i+1}] {base_item} (Regarding {topic or subject})",
                })
    else:
        # Algorithmic generation for other subjects
        for i in range(count):
            if q_type == "mcqs":
                results.append({
                    "id": f"mcq_{i+1}",
                    "question": f"Which of the following accurately describes key principle #{i+1} in {subject}?",
                    "options": [
                        f"Fundamental theorem of {subject} (Standard A)",
                        f"Secondary derivation of {subject} (Alternative B)",
                        f"Empirical observation in {subject} (Option C)",
                        f"None of the above",
                    ],
                    "answer": "Fundamental theorem of {subject} (Standard A)",
                })
            elif q_type == "short":
                results.append({
                    "id": f"short_{i+1}",
                    "question": f"Explain the core concept and significance of topic #{i+1} in {subject} with an example.",
                })
            else:
                results.append({
                    "id": f"long_{i+1}",
                    "question": f"Provide an in-depth analysis, diagrammatic derivation, and practical applications of principle #{i+1} in {subject}.",
                })

    return results


def generate_exam_data(
    title: str,
    class_name: str,
    subject: str,
    exam_type: str,
    chapter_info: str,
    school_name: str,
    school_logo: str,
    mcqs_count: int = 10,
    short_count: int = 5,
    long_count: int = 3,
) -> Dict[str, Any]:
    """
    Generates a structured exam paper containing MCQs, Short Questions, Long Questions, and Answer Keys.
    """
    mcqs = get_curated_or_generated_questions(subject, "mcqs", mcqs_count, chapter_info)
    short_q = get_curated_or_generated_questions(subject, "short", short_count, chapter_info)
    long_q = get_curated_or_generated_questions(subject, "long", long_count, chapter_info)

    # Calculate marks
    mcq_marks = mcqs_count * 1
    short_marks = short_count * 2
    long_marks = long_count * 5
    total_marks = mcq_marks + short_marks + long_marks

    # Compute answer key for MCQs
    answer_key = {}
    for idx, m in enumerate(mcqs, 1):
        answer_key[f"Q{idx}"] = m.get("answer", "A")

    return {
        "title": title or f"{class_name} {subject} Examination",
        "class_name": class_name,
        "subject": subject,
        "exam_type": exam_type,
        "chapter_info": chapter_info,
        "school_name": school_name or "EDUTEST ACADEMY",
        "school_logo": school_logo or "",
        "total_marks": total_marks,
        "time_allowed": "2 Hours" if total_marks >= 40 else "1 Hour",
        "marks_distribution": {
            "mcqs": f"{mcqs_count} x 1 = {mcq_marks} Marks",
            "short": f"{short_count} x 2 = {short_marks} Marks",
            "long": f"{long_count} x 5 = {long_marks} Marks",
        },
        "questions": {
            "mcqs": mcqs,
            "short_questions": short_q,
            "long_questions": long_q,
        },
        "answer_key": answer_key,
    }
