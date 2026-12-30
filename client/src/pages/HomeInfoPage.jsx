import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import HomeNavigation from "../components/HomeNavigation";

const pageContent = {
  about: {
    label: "About ClassEnroll",
    title: "Courses and learning, together in one place.",
    description:
      "ClassEnroll is an online learning platform. Students find and enroll in courses, study lessons, and track their progress. Administrators create the courses and keep the learning materials organized.",
    cards: [
      {
        title: "For students",
        description:
          "Create an account, browse published courses, and enroll in subjects that interest you. Your dashboard keeps enrolled courses, lesson materials, and learning progress together.",
      },
      {
        title: "For administrators",
        description:
          "Create course listings, arrange content into modules and lessons, and publish courses for students. Admin tools also make it easy to review courses and enrollments.",
      },
    ],
  },
  courses: {
    label: "Courses",
    title: "Find a course that interests you.",
    description:
      "Courses are published by administrators and become visible for enrollment. Review the course description and instructor details, then sign in as a student to enroll and access its lessons.",
    cards: [
      {
        title: "Browse",
        description:
          "Explore courses currently open for enrollment. Each listing explains what you will learn and includes course details provided by the instructor.",
      },
      {
        title: "Enroll",
        description:
          "Create a student account or sign in, then choose an available course. Your enrolled courses will appear in your student dashboard.",
      },
      {
        title: "Learn",
        description:
          "Open an enrolled course to follow its modules and lessons. Your dashboard helps you return to your courses and keep track of your learning.",
      },
    ],
    action: { label: "Browse available courses", to: "/#courses" },
  },
  features: {
    label: "Features",
    title: "Everything you need to keep learning.",
    description:
      "Students can manage course access, lesson materials, and progress from one place. Administrators can prepare and maintain the learning content students use.",
    cards: [
      {
        title: "Course enrollment",
        description:
          "Browse courses that are open for enrollment, join the ones you want to study, and return to them from your student dashboard.",
      },
      {
        title: "Organized lessons",
        description:
          "Course content is grouped into modules and lessons, making it easier to follow a subject in a clear order.",
      },
      {
        title: "Progress tracking",
        description:
          "Check your completed learning activities and use your course progress to pick up where you left off.",
      },
      {
        title: "Course management",
        description:
          "Administrators can create courses, add modules and lessons, and update or publish course information for students.",
      },
    ],
  },
  "how-it-works": {
    label: "How it works",
    title: "Get started in a few simple steps.",
    description:
      "The platform has a simple flow: administrators prepare courses, and students use their accounts to enroll and learn.",
    cards: [
      {
        title: "1. Create an account",
        description:
          "Register for a student account, then sign in to open your personal learning dashboard. Administrators sign in with their administrator account.",
      },
      {
        title: "2. Choose a course",
        description:
          "Look through courses that are published and available. Choose one that matches your interests and enroll from your account.",
      },
      {
        title: "3. Study and track progress",
        description:
          "Open your enrolled course, work through its modules and lessons, and check your dashboard to see your learning progress.",
      },
      {
        title: "For administrators",
        description:
          "Sign in to create a course, add its modules and lessons, then publish it so students can find and enroll in it.",
      },
    ],
  },
};

const HomeInfoPage = ({ section }) => {
  const content = pageContent[section];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <HomeNavigation />
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16">
        <motion.header
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            {content.label}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {content.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600 dark:text-slate-300">
            {content.description}
          </p>
        </motion.header>

        <motion.section
          aria-label={`${content.label} information`}
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.14, delayChildren: 0.1 },
            },
          }}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {content.cards.map((card, index) => (
            <motion.article
              key={card.title}
              variants={{
                hidden: { opacity: 0, y: 22, scale: 0.97 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.4, ease: "easeOut" },
                },
              }}
              whileHover={{ y: -6, scale: 1.015 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.35, delay: 0.25 + index * 0.1 }}
                className="mb-5 h-1 w-12 origin-left rounded-full bg-orange-500"
              />
              <h2 className="text-lg font-bold">{card.title}</h2>
              <p className="mt-3 leading-6 text-slate-600 dark:text-slate-300">
                {card.description}
              </p>
            </motion.article>
          ))}
        </motion.section>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          {content.action && (
            <Link
              to={content.action.to}
              className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              {content.action.label}
            </Link>
          )}
          <Link
            to="/"
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600 dark:border-slate-600 dark:text-slate-200"
          >
            Back to Home
          </Link>
        </motion.div>
      </main>
    </div>
  );
};

export default HomeInfoPage;
