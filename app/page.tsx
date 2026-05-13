"use client";

import { useState } from "react";
import Papa from "papaparse";

export default function Home() {
  const [csvData, setCsvData] = useState<any[]>([]);
  const [template, setTemplate] = useState("");
  const [extraInstructions, setExtraInstructions] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [outreachType, setOutreachType] = useState("Email Outreach");
  const [csvColumns, setCsvColumns] = useState<string[]>([]);
  const [csvError, setCsvError] = useState("");

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setCsvError("");

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,

      complete: (results: any) => {
        const rows = results.data;

        if (!rows.length) {
          setCsvError("CSV file is empty.");
          return;
        }

        const keys = Object.keys(rows[0]).map((k) =>
          k.toLowerCase().trim()
        );

        setCsvColumns(keys);

        const companyKey =
          keys.find((k) =>
            k.includes("company_name")
          ) ||
          keys.find((k) =>
            k.includes("company")
          ) ||
          keys.find((k) =>
            k.includes("organization")
          ) ||
          "";

        const websiteKey =
          keys.find((k) =>
            k.includes("website")
          ) || "";

        const fullNameKey =
          keys.find((k) =>
            k.includes("full_name")
          ) ||
          keys.find((k) =>
            k.includes("name")
          ) ||
          "";

        const emailKey =
          keys.find((k) =>
            k.includes("email")
          ) || "";

        if (!companyKey) {
          setCsvError(`
Could not detect company column.

Your CSV should contain something like:

• company_name
• company
• prospect_company_name
• startup
• organization

Detected columns:
${keys.join(", ")}
          `);

          return;
        }

        const formattedRows = rows.map((row: any) => {
          const originalKeys = Object.keys(row);

          const getValue = (searchKey: string) => {
            const realKey = originalKeys.find(
              (k) =>
                k.toLowerCase().trim() === searchKey
            );

            return realKey ? row[realKey] : "";
          };

          const fullName = getValue(fullNameKey);

          const firstName =
            fullName?.split(" ")[0] || "";

          return {
            ...row,

            detectedCompany:
              getValue(companyKey),

            detectedWebsite:
              getValue(websiteKey),

            detectedName: fullName,

            detectedFirstName: firstName,

            detectedEmail:
              getValue(emailKey),
          };
        });

        setCsvData(formattedRows);
      },

      error: () => {
        setCsvError(
          "Could not read CSV file."
        );
      },
    });
  };

  const generateOutreach = async () => {
    if (!template.trim()) {
      alert("Please enter outreach template.");
      return;
    }

    if (!csvData.length) {
      alert("Please upload CSV.");
      return;
    }

    setLoading(true);
    setResults([]);

    try {
      const generatedResults: string[] = [];

      for (const company of csvData) {
        const response = await fetch(
          "/api/generate",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              companyName:
                company.detectedCompany,

              website:
                company.detectedWebsite,

              firstName:
                company.detectedFirstName,

              fullName:
                company.detectedName,

              email:
                company.detectedEmail,

              outreachType,

              template,

              extraInstructions,
            }),
          }
        );

        const data = await response.json();

        generatedResults.push(
          data.output ||
            "Failed to generate outreach."
        );
      }

      setResults(generatedResults);
    } catch (error) {
      console.error(error);

      alert("Something went wrong.");
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-black text-white">
      {/* TOP NAVBAR */}
      <div className="sticky top-0 z-50 border-b border-purple-900 bg-black/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/logo.png"
              alt="logo"
              className="w-12 h-12 rounded-2xl"
            />

            <div>
              <h1 className="text-2xl font-bold">
                Synhverse
              </h1>

              <p className="text-sm text-purple-300">
                AI Outreach Engine
              </p>
            </div>
          </div>

          {/* MOVED AI BADGE HERE */}
          <div className="bg-purple-900/40 border border-purple-700 px-5 py-3 rounded-full text-sm text-purple-100">
            ⚡ AI Personalized Outreach
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* HERO */}
        <div className="mb-16">
          <h1 className="text-6xl font-black leading-tight max-w-4xl">
            Generate AI Personalized
            Outreach at Scale
          </h1>

          <p className="text-xl text-purple-200 mt-6 max-w-3xl leading-relaxed">
            Upload CSV files, customize
            templates, and generate
            AI-driven cold emails or
            LinkedIn outreach messages.
          </p>
        </div>

        {/* MAIN GRID */}
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* LEFT SIDE */}
          <div className="bg-[#12001f] border border-purple-900 rounded-3xl p-10">
            <h2 className="text-5xl font-bold text-purple-200">
              Upload CSV
            </h2>

            <p className="mt-6 text-2xl text-purple-100 leading-relaxed">
              Upload any CSV format.
              Synhverse automatically
              detects company & contact
              information.
            </p>

            <div className="mt-10">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="w-full bg-black border border-purple-700 rounded-2xl p-5 text-xl"
              />
            </div>

            {csvError && (
              <div className="mt-8 bg-red-950 border border-red-700 text-red-200 p-6 rounded-2xl whitespace-pre-wrap text-lg leading-relaxed">
                {csvError}
              </div>
            )}

            {csvData.length > 0 && (
              <div className="mt-8 bg-black/40 border border-purple-900 rounded-2xl p-6">
                <p className="text-3xl font-bold text-purple-300">
                  Companies Loaded:{" "}
                  {csvData.length}
                </p>

                <div className="mt-6">
                  <p className="text-xl mb-4">
                    Detected Columns:
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {csvColumns.map(
                      (col, index) => (
                        <span
                          key={index}
                          className="bg-purple-900/40 border border-purple-700 px-4 py-2 rounded-xl text-lg"
                        >
                          {col}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-10">
              <label className="text-3xl font-bold">
                Outreach Type
              </label>

              <select
                value={outreachType}
                onChange={(e) =>
                  setOutreachType(
                    e.target.value
                  )
                }
                className="w-full mt-4 bg-black border border-purple-700 rounded-2xl p-5 text-xl"
              >
                <option>
                  📧 Email Outreach
                </option>

                <option>
                  💼 LinkedIn Outreach
                </option>
              </select>
            </div>

            <div className="mt-10">
              <label className="text-3xl font-bold">
                Outreach Template
              </label>

              <textarea
                value={template}
                onChange={(e) =>
                  setTemplate(
                    e.target.value
                  )
                }
                placeholder="Paste your outreach template..."
                className="w-full h-[400px] mt-4 bg-black border border-purple-700 rounded-2xl p-6 text-xl leading-relaxed"
              />
            </div>

            <div className="mt-10">
              <label className="text-3xl font-bold">
                Extra AI Instructions
              </label>

              <textarea
                value={extraInstructions}
                onChange={(e) =>
                  setExtraInstructions(
                    e.target.value
                  )
                }
                placeholder="Example: Keep under 100 words. Friendly tone. Add subject line."
                className="w-full h-[180px] mt-4 bg-black border border-purple-700 rounded-2xl p-6 text-xl leading-relaxed"
              />
            </div>

            <button
              onClick={generateOutreach}
              disabled={loading}
              className="mt-10 w-full bg-gradient-to-r from-purple-600 to-fuchsia-500 hover:opacity-90 transition-all rounded-2xl py-6 text-3xl font-bold"
            >
              {loading
                ? "Generating..."
                : "Generate Outreach"}
            </button>
          </div>

          {/* RIGHT SIDE */}
          <div className="bg-[#12001f] border border-purple-900 rounded-3xl p-10 sticky top-28">
            <div>
              {/* REDUCED FONT SIZE */}
              <h2 className="text-4xl font-bold leading-tight">
                Generated Outreach
              </h2>

              <p className="text-xl text-purple-200 mt-3">
                AI-personalized outreach
                messages
              </p>
            </div>

            {!results.length && (
              <div className="mt-10 border border-dashed border-purple-900 rounded-3xl h-[500px] flex items-center justify-center text-center text-purple-300 text-2xl px-10">
                Upload CSV + enter
                template to generate AI
                outreach messages.
              </div>
            )}

            <div className="space-y-8 mt-10 max-h-[900px] overflow-y-auto pr-2">
              {results.map(
                (result, index) => (
                  <div
                    key={index}
                    className="bg-black border border-purple-900 rounded-3xl overflow-hidden"
                  >
                    <div className="border-b border-purple-900 px-8 py-8">
                      <p className="text-lg tracking-[0.3em] uppercase text-purple-300">
                        Company
                      </p>

                      <h3 className="text-5xl font-bold mt-4">
                        {csvData[index]
                          ?.detectedCompany ||
                          "Company"}
                      </h3>
                    </div>

                    <div className="p-8">
                      <div className="bg-[#060009] border border-purple-900 rounded-3xl p-10 whitespace-pre-wrap text-2xl leading-[2.2] text-gray-100">
                        {result}
                      </div>

                      <div className="flex gap-4 mt-8">
                        <button className="bg-gradient-to-r from-purple-600 to-fuchsia-500 px-8 py-4 rounded-2xl text-xl font-semibold">
                          Copy Message
                        </button>

                        <button className="border border-purple-800 px-8 py-4 rounded-2xl text-xl text-purple-200">
                          Save Draft
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}