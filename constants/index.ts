import { FaCode } from "react-icons/fa6";
import { HiCodeBracketSquare } from "react-icons/hi2";
import { GrResources } from "react-icons/gr";
import { MdQuiz } from "react-icons/md";
import { GoShieldLock } from "react-icons/go";
import { IoShareSocialSharp } from "react-icons/io5";
export const navbarRoutes = [
  {
    id: 1,
    path: "/challenges",
    text: "Challenges",
  },
  {
    id: 2,
    path: "/solutions",
    text: "Solutions",
  },
  {
    id: 3,
    path: "/resources",
    text: "Resources",
  },
  // {
  //   id: 3,
  //   path: "/",
  //   text: "Blog",
  // },
  {
    id: 4,
    path: "/quizzes",
    text: "Quizzes",
  },
];
export const mobileNavbarRoutes = [
  {
    id: 1,
    path: "/challenges",
    text: "Challenges",
    symbol: FaCode,
  },
  {
    id: 2,
    path: "/solutions",
    text: "Solutions",
    symbol: HiCodeBracketSquare,
  },
  {
    id: 3,
    path: "/resources",
    text: "Resources",
    symbol: GrResources,
  },
  {
    id: 4,
    path: "/",
    text: "Quizzes",
    symbol: MdQuiz,
  },
];

export const workData = [
  {
    id: 1,
    title: "Sign up for free in seconds",
    description:
      "Create an account quickly and easily to start exploring all the available challenges.",
    icon: GoShieldLock,
  },
  {
    id: 2,
    title: "Find the Perfect Challenge ",
    description:
      "Start your web development mastery by picking the perfect design challenge and building it.",
    icon: FaCode,
  },
  {
    id: 3,
    title: "Share your solution",
    description:
      "Submit your completed projects and receive valuable feedback from the community to enhance your abilities.",
    icon: IoShareSocialSharp,
  },
];

export const faqs = [
  {
    id: 1,
    question: "What is 100xcoding and what does it offer?",
    answer:
      "100x Coding is a platform designed to help you improve your coding skills. It offers a variety of coding challenges across different difficulty levels to help you practice and learn new concepts.",
  },
  {
    id: 2,
    question: "What difficulty levels do the coding challenges have?",
    answer:
      "100xCoding offers challenges in three main difficulty levels: Beginner, Intermediate, and Advanced. This allows you to find challenges that match your current skill level and gradually progress as you learn.",
  },
  {
    id: 3,
    question: "Are there hints or solutions available for the challenges?",
    answer:
      "Don't get discouraged if you hit a roadblock on a challenge! We also provide links to helpful resources like tutorials and articles to solidify your understanding. Stuck and need a different perspective? Additionally, we have a Discord server, where you can connect with the 100x Coding community there for further guidance and support.",
  },
  {
    id: 4,
    question: "Can I skip challenges or do I have to complete them in order?",
    answer:
      "You can skip challenges if you prefer, but it's generally recommended to work through them in order. This will ensure you build a strong foundation in core concepts before moving on to more advanced topics.",
  },
  {
    id: 5,
    question: "How can I submit my code and see if it works?",
    answer:
      "Each challenge includes a code editor for writing your solution. Once your challenge is completed and published, community members will provide feedback on your code based on the challenge.",
  },
];
