import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from "../components/Navbar";
import Select from 'react-select';
import { apiFetch } from '../helper';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { SUPPORTED_LANGUAGES, LANGUAGE_CONFIG } from '../constants/languages';

const customStyles = {
  control: (provided, state) => ({
    ...provided,
    backgroundColor: '#090a0c',
    borderColor: state.isFocused ? '#6b6b6b' : '#26272a',
    boxShadow: 'none',
    padding: '2px',
    borderRadius: '6px',
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: '#111214',
    border: '1px solid #26272a',
    color: '#fff',
    width: "100%",
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused ? '#1c1d1f' : '#111214',
    color: '#fff',
    cursor: 'pointer',
  }),
  singleValue: (provided) => ({
    ...provided,
    color: '#fff',
  }),
  placeholder: (provided) => ({
    ...provided,
    color: '#777777',
  }),
};

// Small text badge shown before each project name, like JS in the screenshot.
const LANGUAGE_BADGE = {
  javascript: "JS",
  python: "PY",
  java: "Java",
  c: "C",
  cpp: "C++",
};

const LANGUAGE_OPTIONS = SUPPORTED_LANGUAGES.map((key) => ({
  label: LANGUAGE_CONFIG[key].label,
  value: key,
}));

const Home = () => {
  const [isCreateModelShow, setIsCreateModelShow] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const [isEditModelShow, setIsEditModelShow] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [fullName, setFullName] = useState("");
  const [projects, setProjects] = useState(null);
  const [name, setName] = useState("");
  const [editProjId, setEditProjId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  const getProjects = useCallback(async () => {
    const { data } = await apiFetch("/getProjects", { method: "POST" });
    if (data.success) {
      setProjects(data.projects);
    } else {
      toast.error(data.msg);
    }
  }, []);

  const getMe = useCallback(async () => {
    const { data } = await apiFetch("/auth/me");
    if (data.success) setFullName(data.user.fullName);
  }, []);

  useEffect(() => {
    getProjects();
    getMe();
  }, [getProjects, getMe]);

  const visibleProjects = useMemo(() => {
    if (!projects) return projects;
    const term = searchTerm.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter((project) => project.name.toLowerCase().includes(term));
  }, [projects, searchTerm]);

  const handleLanguageChange = (selectedOption) => {
    setSelectedLanguage(selectedOption);
  };

  const closeModals = () => {
    setIsCreateModelShow(false);
    setIsEditModelShow(false);
    setName("");
    setSelectedLanguage(null);
    setEditProjId("");
  };

  const createProj = async () => {
    if (!name.trim() || !selectedLanguage || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await apiFetch("/createProj", {
        method: "POST",
        body: JSON.stringify({
          name,
          projLanguage: selectedLanguage.value,
        }),
      });
      if (data.success) {
        closeModals();
        navigate("/editor/" + data.projectId);
      } else {
        toast.error(data.msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteProject = async (id) => {
    const conf = confirm("Are you sure you want to delete this project?");
    if (!conf) return;
    const { data } = await apiFetch("/deleteProject", {
      method: "POST",
      body: JSON.stringify({ projectId: id }),
    });
    if (data.success) {
      getProjects();
    } else {
      toast.error(data.msg);
    }
  };

  const updateProj = async () => {
    if (!name.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await apiFetch("/editProject", {
        method: "POST",
        body: JSON.stringify({ projectId: editProjId, name }),
      });
      if (!data.success) toast.error(data.msg);
      closeModals();
      getProjects();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="mx-auto w-full max-w-[1120px] px-4 pb-10 pt-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight">Projects</h1>
            <p className="mt-1 text-sm text-muted">
              {fullName
                ? `Hi, ${fullName} — select a project to open the editor.`
                : "Select a project to open the editor."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-3 focus-within:border-[#555555]">
              <FiSearch className="text-muted" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[180px] bg-transparent text-sm text-white outline-none placeholder:text-[#777777]"
              />
            </div>
            <button
              onClick={() => { setIsCreateModelShow(true) }}
              className="btnNormal btn-primary !w-fit flex h-10 items-center gap-1 px-4"
            >
              <FiPlus /> New project
            </button>
          </div>
        </div>

        <div className="mt-8 overflow-x-auto rounded-lg border border-border">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-[1fr_1fr_190px] items-center bg-surface px-5 py-3 text-[11px] font-semibold tracking-wide text-muted">
              <span>NAME</span>
              <span>LAST MODIFIED</span>
              <span className="text-right">ACTIONS</span>
            </div>

            {
              visibleProjects === null ? (
                <p className="border-t border-border px-5 py-4 text-sm text-muted">
                  Loading projects...
                </p>
              ) : visibleProjects.length > 0 ? visibleProjects.map((project) => {
                return (
                  <div
                    key={project._id}
                    className="grid grid-cols-[1fr_1fr_190px] items-center border-t border-border px-5 py-4 hover:bg-surface"
                  >
                    <div
                      onClick={() => { navigate("/editor/" + project._id) }}
                      className="flex min-w-0 cursor-pointer items-center gap-3"
                    >
                      <span className="flex h-7 min-w-8 shrink-0 items-center justify-center rounded border border-border bg-surface px-1 text-[11px] font-medium text-muted">
                        {LANGUAGE_BADGE[project.projLanguage] || "Code"}
                      </span>
                      <span className="truncate font-medium text-[#eeeeee]">{project.name}</span>
                    </div>

                    <p className="text-sm text-muted">{new Date(project.date).toDateString()}</p>

                    <div className="flex items-center justify-end gap-4 text-sm">
                      <button
                        onClick={() => { navigate("/editor/" + project._id) }}
                        className="text-muted hover:text-white"
                      >
                        Open
                      </button>
                      <button
                        onClick={() => {
                          setIsEditModelShow(true);
                          setEditProjId(project._id);
                          setName(project.name);
                        }}
                        className="text-muted hover:text-white"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => { deleteProject(project._id) }}
                        className="text-muted hover:text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              }) : (
                <p className="border-t border-border px-5 py-4 text-sm text-muted">
                  {searchTerm ? "No projects match your search." : "No projects yet — create your first one!"}
                </p>
              )
            }
          </div>
        </div>
      </main>

      {
        isCreateModelShow &&
        <div onClick={(e) => {
          if (e.target.classList.contains("modelCon")) closeModals();
        }} className='modelCon flex flex-col items-center justify-center w-screen h-screen fixed top-0 left-0 bg-black/70 px-4 z-50'>
          <div className="modelBox card flex flex-col items-start p-6 w-[92vw] max-w-[420px] shadow-soft">
            <h3 className='text-lg font-semibold'>Create Project</h3>
            <div className="inputBox">
              <input onChange={(e) => { setName(e.target.value) }} value={name} type="text" placeholder='Enter your project name' />
            </div>
            <Select
              placeholder="Select a Language"
              options={LANGUAGE_OPTIONS}
              styles={customStyles}
              value={selectedLanguage}
              onChange={handleLanguageChange}
              className="w-full"
            />
            {selectedLanguage && (
              <>
                <p className="text-sm text-muted mt-3">
                  Selected Language: {selectedLanguage.label}
                </p>
                <button disabled={isSubmitting} onClick={createProj} className="btnNormal btn-primary mt-3">
                  {isSubmitting ? "Creating..." : "Create"}
                </button>
              </>
            )}
          </div>
        </div>
      }

      {
        isEditModelShow &&
        <div onClick={(e) => {
          if (e.target.classList.contains("modelCon")) closeModals();
        }} className='modelCon flex flex-col items-center justify-center w-screen h-screen fixed top-0 left-0 bg-black/70 px-4 z-50'>
          <div className="modelBox card flex flex-col items-start p-6 w-[92vw] max-w-[420px] shadow-soft">
            <h3 className='text-lg font-semibold'>Update Project</h3>
            <div className="inputBox">
              <input onChange={(e) => { setName(e.target.value) }} value={name} type="text" placeholder='Enter your project name' />
            </div>

            <button disabled={isSubmitting} onClick={updateProj} className="btnNormal btn-primary mt-3">
              {isSubmitting ? "Updating..." : "Update"}
            </button>
          </div>
        </div>
      }
    </div>
  );
};

export default Home;
