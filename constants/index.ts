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
