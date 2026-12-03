CREATE TABLE hello_messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  text text NOT NULL CHECK (char_length(text) BETWEEN 1 AND 280 AND length(trim(text)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
