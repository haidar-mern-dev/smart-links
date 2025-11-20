"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import { generateDescription } from "../redux/slices/aiSlice";

export default function GenerateDescriptionButton() {
  const dispatch = useDispatch();
  const { loading, result } = useSelector((state) => state.ai);
  const [input, setInput] = useState("");

  const handleClick = async () => {
    if (!input) return;
    // dispatch thunk
    dispatch(generateDescription({ text: input }));
  };

  return (
    <Wrapper>
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter text to generate description"
      />
      <Button onClick={handleClick} disabled={loading}>
        {loading ? "Generating..." : "Generate Description"}
      </Button>
      {result && (
        <Result>
          <h4>Result</h4>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </Result>
      )}
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 600px;
`;

const Input = styled.input`
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
`;

const Button = styled.button`
  padding: 10px 14px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
`;

const Result = styled.div`
  background: #f7f9fc;
  padding: 12px;
  border-radius: 8px;
`;
