import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck, FiCircle, FiSearch } from "react-icons/fi";
import Navbar from "../../components/Navbar";
import { getProblems } from "../services/dsaApi";
import "../dsa.css";

const TOPICS = ["All Topics", "Arrays", "Strings", "Binary Search", "Sliding Window"];
const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

const PracticeList = () => {
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All Topics");
  const [difficulty, setDifficulty] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { ok, data } = await getProblems();
      if (ok) {
        setProblems(data.problems);
        setStats(data.stats);
      }
      setIsLoading(false);
    };
    load();
  }, []);

  const visible = problems.filter((problem) => {
    const matchesSearch = problem.title.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = topic === "All Topics" || problem.topic === topic;
    const matchesDifficulty =
      difficulty === "All" || problem.difficulty === difficulty;
    return matchesSearch && matchesTopic && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-[1120px] px-4 pb-10 pt-12 sm:px-6">
        <h1 className="text-[28px] font-semibold tracking-tight">DSA Practice</h1>
        <p className="mt-1 text-sm text-muted">
          Striver A2Z order · Arrays, Strings, Binary Search, Sliding Window
        </p>

        {stats && (
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="card px-4 py-3">
              <p className="text-lg font-semibold">
                {stats.solved} / {stats.total}
              </p>
              <p className="text-xs text-muted">Solved</p>
            </div>
            <div className="card px-4 py-3">
              <p className="difficulty-easy text-lg font-semibold">{stats.easySolved}</p>
              <p className="text-xs text-muted">Easy</p>
            </div>
            <div className="card px-4 py-3">
              <p className="difficulty-medium text-lg font-semibold">{stats.mediumSolved}</p>
              <p className="text-xs text-muted">Medium</p>
            </div>
            <div className="card px-4 py-3">
              <p className="difficulty-hard text-lg font-semibold">{stats.hardSolved}</p>
              <p className="text-xs text-muted">Hard</p>
            </div>
            <div className="card px-4 py-3">
              <p className="text-lg font-semibold">
                {stats.streak} {stats.streak === 1 ? "day" : "days"}
              </p>
              <p className="text-xs text-muted">Streak</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {TOPICS.map((name) => (
            <button
              key={name}
              onClick={() => setTopic(name)}
              className={`dsa-chip ${topic === name ? "dsa-chip-active" : ""}`}
            >
              {name}
            </button>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
          {DIFFICULTIES.map((name) => (
            <button
              key={name}
              onClick={() => setDifficulty(name)}
              className={`dsa-chip ${difficulty === name ? "dsa-chip-active" : ""}`}
            >
              {name}
            </button>
          ))}
          <div className="ml-auto flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3 focus-within:border-[#555555]">
            <FiSearch className="text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems"
              className="w-[160px] bg-transparent text-sm text-white outline-none placeholder:text-[#777777]"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-border">
          <div className="min-w-[560px]">
            <div className="grid grid-cols-[70px_1fr_130px_170px] items-center bg-surface px-5 py-3 text-[11px] font-semibold tracking-wide text-muted">
              <span>STATUS</span>
              <span>PROBLEM</span>
              <span>DIFFICULTY</span>
              <span>TOPIC</span>
            </div>

            {isLoading ? (
              <p className="border-t border-border px-5 py-4 text-sm text-muted">
                Loading problems...
              </p>
            ) : visible.length === 0 ? (
              <p className="border-t border-border px-5 py-4 text-sm text-muted">
                No problems found.
              </p>
            ) : (
              visible.map((problem, index) => (
                <Link
                  key={problem.slug}
                  to={`/practice/${problem.slug}`}
                  className="grid grid-cols-[70px_1fr_130px_170px] items-center border-t border-border px-5 py-4 hover:bg-surface"
                >
                  <span>
                    {problem.solved ? (
                      <FiCheck className="difficulty-easy" />
                    ) : (
                      <FiCircle className={problem.attempted ? "difficulty-medium" : "text-[#525252]"} />
                    )}
                  </span>
                  <span className="truncate font-medium text-[#eeeeee]">
                    {index + 1}. {problem.title}
                  </span>
                  <span className={`difficulty-${problem.difficulty.toLowerCase()} text-sm`}>
                    {problem.difficulty}
                  </span>
                  <span className="text-sm text-muted">{problem.topic}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PracticeList;
