import Room from "../models/Room.js";

const LANGUAGE_IDS = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  cpp: 54,        // C++ (GCC 9.2.0)
  java: 62,       // Java (OpenJDK 13)
};

const toBase64 = (str) => Buffer.from(str || "", "utf-8").toString("base64");
const fromBase64 = (str) =>
  str ? Buffer.from(str, "base64").toString("utf-8") : "";

// POST /api/code/run
export const runCode = async (req, res) => {
  try {
    const { language, code, stdin } = req.body;

    if (!code) {
      return res.status(400).json({ message: "Code is required" });
    }

    const languageId = LANGUAGE_IDS[language];
    if (!languageId) {
      return res.status(400).json({ message: "Unsupported language" });
    }

    const response = await fetch(
      "https://ce.judge0.com/submissions?base64_encoded=true&wait=true",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_code: toBase64(code),
          language_id: languageId,
          stdin: toBase64(stdin || ""),
        }),
      }
    );

    const data = await response.json();

    const stdout = fromBase64(data.stdout);
    const stderr = fromBase64(data.stderr);
    const compileOutput = fromBase64(data.compile_output);

    const output =
      stdout || stderr || compileOutput || data.message || "No output";

    const isError = Boolean(
      stderr || compileOutput || (data.status && data.status.id > 3)
    );

    res.status(200).json({
      output,
      isError,
      status: data.status?.description || "Completed",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/code/run-tests (Host only)
export const runHiddenTestCases = async (req, res) => {
  try {
    const { roomId, language, code } = req.body;

    if (!code) return res.status(400).json({ message: "Code is required" });

    const languageId = LANGUAGE_IDS[language];
    if (!languageId) {
      return res.status(400).json({ message: "Unsupported language" });
    }

    const room = await Room.findOne({ roomId });
    if (!room) return res.status(404).json({ message: "Room not found" });

    if (room.host.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the interviewer can run hidden test cases" });
    }

    const testCases = room.hiddenTestCases || [];
    if (testCases.length === 0) {
      return res.status(400).json({ message: "No hidden test cases added" });
    }

    const results = [];
    let passedCount = 0;

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const response = await fetch(
        "https://ce.judge0.com/submissions?base64_encoded=true&wait=true",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source_code: toBase64(code),
            language_id: languageId,
            stdin: toBase64(tc.input || ""),
          }),
        }
      );

      const data = await response.json();
      const stdout = fromBase64(data.stdout);
      const stderr = fromBase64(data.stderr);
      const compileOutput = fromBase64(data.compile_output);

      const actualOutput = (stdout || stderr || compileOutput || "").trim();
      const expected = (tc.expectedOutput || "").trim();
      const isError = Boolean(
        stderr || compileOutput || (data.status && data.status.id > 3)
      );
      const passed = !isError && actualOutput === expected;

      if (passed) passedCount++;

      results.push({
        index: i + 1,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: actualOutput || "(empty)",
        passed,
      });
    }

    res.status(200).json({
      passedCount,
      totalCount: testCases.length,
      results,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/code/submit (Candidate submit)
export const submitCandidateCode = async (req, res) => {
  try {
    const { roomId, language, code } = req.body;

    if (!code) return res.status(400).json({ message: "Code is required" });

    const languageId = LANGUAGE_IDS[language];
    if (!languageId) {
      return res.status(400).json({ message: "Unsupported language" });
    }

    const room = await Room.findOne({ roomId });
    if (!room) return res.status(404).json({ message: "Room not found" });

    const testCases = room.hiddenTestCases || [];
    if (testCases.length === 0) {
      return res
        .status(400)
        .json({ message: "No test cases configured by interviewer yet" });
    }

    const results = [];
    let passedCount = 0;

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const response = await fetch(
        "https://ce.judge0.com/submissions?base64_encoded=true&wait=true",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source_code: toBase64(code),
            language_id: languageId,
            stdin: toBase64(tc.input || ""),
          }),
        }
      );

      const data = await response.json();
      const stdout = fromBase64(data.stdout);
      const stderr = fromBase64(data.stderr);
      const compileOutput = fromBase64(data.compile_output);

      const actualOutput = (stdout || stderr || compileOutput || "").trim();
      const expected = (tc.expectedOutput || "").trim();
      const isError = Boolean(
        stderr || compileOutput || (data.status && data.status.id > 3)
      );
      const passed = !isError && actualOutput === expected;

      if (passed) passedCount++;

      results.push({
        index: i + 1,
        passed,
      });
    }

    res.status(200).json({
      passedCount,
      totalCount: testCases.length,
      results,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};