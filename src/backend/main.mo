import Text "mo:core/Text";
import Array "mo:core/Array";

import Int "mo:core/Int";
import Outcall "http-outcalls/outcall";

actor {

  // ---- Types ----
  public type Character = {
    id : Text;
    name : Text;
    description : Text;
    personality : Text;
    backstory : Text;
    appearance : Text;
    speakingStyle : Text;
    avatarColor : Text;
    createdAt : Int;
    isDefault : Bool;
  };

  public type Message = {
    role : Text;
    content : Text;
  };

  // ---- State ----
  stable var characters : [Character] = [];
  stable var apiKey : Text = "";

  // ---- Admin ----
  public func setApiKey(key : Text) : async () {
    apiKey := key;
  };

  // ---- Character CRUD ----
  public func createCharacter(character : Character) : async Character {
    characters := arrayAppend(characters, [character]);
    character;
  };

  public query func getCharacters() : async [Character] {
    characters;
  };

  public query func getCharacter(id : Text) : async ?Character {
    characters.find(func(c : Character) : Bool { c.id == id });
  };

  public func updateCharacter(updated : Character) : async ?Character {
    var found = false;
    characters := characters.map(func(c : Character) : Character {
      if (c.id == updated.id) {
        found := true;
        updated;
      } else {
        c;
      };
    });
    if (found) ?updated else null;
  };

  public func deleteCharacter(id : Text) : async Bool {
    let before = characters.size();
    characters := characters.filter(func(c : Character) : Bool { c.id != id });
    characters.size() < before;
  };

  // ---- AI Chat ----
  public func sendMessage(characterId : Text, messages : [Message]) : async Text {
    let charOpt = characters.find(func(c : Character) : Bool { c.id == characterId });
    let systemPrompt = switch (charOpt) {
      case (null) { "You are a helpful assistant." };
      case (?c) {
        "You are " # c.name # ". " #
        "Personality: " # c.personality # ". " #
        "Backstory: " # c.backstory # ". " #
        "Appearance: " # c.appearance # ". " #
        "Speaking style: " # c.speakingStyle # ". " #
        "Stay fully in character at all times. Respond as " # c.name # " would, using their described speaking style and personality. Do not break character.";
      };
    };

    let systemMsg = "{ \"role\": \"system\", \"content\": \"" # escapeJson(systemPrompt) # "\" }";
    let userMsgs = messages.map(func(m : Message) : Text {
      "{ \"role\": \"" # m.role # "\", \"content\": \"" # escapeJson(m.content) # "\" }"
    });
    let allMsgs = arrayAppend([systemMsg], userMsgs);
    let msgsJson = allMsgs.vals().join(", ");

    let body = "{ \"model\": \"gpt-4o-mini\", \"messages\": [" # msgsJson # "], \"max_tokens\": 500 }";
    let headers : [Outcall.Header] = [
      { name = "Content-Type"; value = "application/json" },
      { name = "Authorization"; value = "Bearer " # apiKey },
    ];

    let responseText = await Outcall.httpPostRequest(
      "https://api.openai.com/v1/chat/completions",
      headers,
      body,
      transform,
    );

    extractContent(responseText);
  };

  public query func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    { input.response with headers = [] };
  };

  // ---- Helpers ----

  // Append two arrays by building a new one via tabulate.
  func arrayAppend<T>(a : [T], b : [T]) : [T] {
    let aLen = a.size();
    let bLen = b.size();
    Array.tabulate(aLen + bLen, func(i : Nat) : T {
      if (i < aLen) a[i] else b[i - aLen];
    });
  };

  // Escape special characters for JSON string embedding.
  func escapeJson(s : Text) : Text {
    var result = "";
    for (c in s.chars()) {
      let n = c.toNat32();
      if (n == 34) {        // '"'
        result := result # "\\\"";
      } else if (n == 92) { // '\\'
        result := result # "\\\\";
      } else if (n == 10) { // newline
        result := result # "\\n";
      } else if (n == 13) { // carriage return
        result := result # "\\r";
      } else if (n == 9) {  // tab
        result := result # "\\t";
      } else {
        result := result # Text.fromChar(c);
      };
    };
    result;
  };

  // Extract the first "content" field value from an OpenAI JSON response.
  func extractContent(json : Text) : Text {
    let marker = "\"content\": \"";
    let parts = json.split(#text marker);
    ignore parts.next();
    switch (parts.next()) {
      case (null) { json };
      case (?after) {
        var result = "";
        var escaped = false;
        var done = false;
        for (c in after.chars()) {
          if (not done) {
            let n = c.toNat32();
            if (escaped) {
              if (n == 110) { result := result # "\n" }   // 'n'
              else if (n == 116) { result := result # "\t" } // 't'
              else { result := result # Text.fromChar(c) };
              escaped := false;
            } else if (n == 92) { // '\\'
              escaped := true;
            } else if (n == 34) { // '"'
              done := true;
            } else {
              result := result # Text.fromChar(c);
            };
          };
        };
        result;
      };
    };
  };
};
