import Map "mo:core/Map";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Data Types
  public type Transaction = {
    id : Nat;
    date : Text;
    amount : Float;
    transactionType : Text;
    category : Text;
    description : Text;
  };

  module Transaction {
    public func compare(transaction1 : Transaction, transaction2 : Transaction) : Order.Order {
      Nat.compare(transaction1.id, transaction2.id);
    };
  };

  public type Budget = {
    category : Text;
    monthlyLimit : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  public type MonthlySummary = {
    totalIncome : Float;
    totalExpenses : Float;
  };

  public type CategoryTotal = {
    category : Text;
    total : Float;
  };

  // Data Storage
  var nextTransactionId = 1;

  let userTransactions = Map.empty<Principal, Map.Map<Nat, Transaction>>();
  let userBudgets = Map.empty<Principal, Map.Map<Text, Budget>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Transaction Functions
  public shared ({ caller }) func createTransaction(date : Text, amount : Float, transactionType : Text, category : Text, description : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create transactions");
    };

    let transaction : Transaction = {
      id = nextTransactionId;
      date;
      amount;
      transactionType;
      category;
      description;
    };

    let currentTransactions = switch (userTransactions.get(caller)) {
      case (?txs) { txs };
      case (null) { Map.empty<Nat, Transaction>() };
    };

    currentTransactions.add(nextTransactionId, transaction);
    userTransactions.add(caller, currentTransactions);

    nextTransactionId += 1;
  };

  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };

    switch (userTransactions.get(caller)) {
      case (?txs) { txs.values().toArray().sort() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func updateTransaction(id : Nat, date : Text, amount : Float, transactionType : Text, category : Text, description : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update transactions");
    };

    switch (userTransactions.get(caller)) {
      case (?txs) {
        if (not txs.containsKey(id)) {
          Runtime.trap("Transaction not found");
        };

        let updatedTransaction : Transaction = {
          id;
          date;
          amount;
          transactionType;
          category;
          description;
        };

        txs.add(id, updatedTransaction);
      };
      case (null) { Runtime.trap("No transactions found for user") };
    };
  };

  public shared ({ caller }) func deleteTransaction(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete transactions");
    };

    switch (userTransactions.get(caller)) {
      case (?txs) {
        if (not txs.containsKey(id)) {
          Runtime.trap("Transaction not found");
        };
        txs.remove(id);
      };
      case (null) { Runtime.trap("No transactions found for user") };
    };
  };

  // Budget Functions
  public shared ({ caller }) func createOrUpdateBudget(category : Text, monthlyLimit : Float) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can manage budgets");
    };

    let budget : Budget = {
      category;
      monthlyLimit;
    };

    let currentBudgets = switch (userBudgets.get(caller)) {
      case (?budgets) { budgets };
      case (null) { Map.empty<Text, Budget>() };
    };

    currentBudgets.add(category, budget);
    userBudgets.add(caller, currentBudgets);
  };

  public query ({ caller }) func getAllBudgets() : async [Budget] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view budgets");
    };

    switch (userBudgets.get(caller)) {
      case (?budgets) { budgets.values().toArray() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func deleteBudget(category : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete budgets");
    };

    switch (userBudgets.get(caller)) {
      case (?budgets) {
        if (not budgets.containsKey(category)) {
          Runtime.trap("Budget not found");
        };
        budgets.remove(category);
      };
      case (null) { Runtime.trap("No budgets found for user") };
    };
  };

  // Summary Functions
  public query ({ caller }) func getMonthlySummary(month : Text) : async MonthlySummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view summaries");
    };

    var totalIncome : Float = 0.0;
    var totalExpenses : Float = 0.0;

    switch (userTransactions.get(caller)) {
      case (?txs) {
        for (tx in txs.values()) {
          if (tx.date.startsWith(#text month)) {
            if (tx.transactionType == "income") {
              totalIncome += tx.amount;
            } else if (tx.transactionType == "expense") {
              totalExpenses += tx.amount;
            };
          };
        };
      };
      case (null) {};
    };

    {
      totalIncome;
      totalExpenses;
    };
  };

  public query ({ caller }) func getCategoryTotals(month : Text) : async [CategoryTotal] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view category totals");
    };

    let categoryMap = Map.empty<Text, Float>();

    switch (userTransactions.get(caller)) {
      case (?txs) {
        for (tx in txs.values()) {
          if (tx.date.startsWith(#text month) and tx.transactionType == "expense") {
            let currentTotal = switch (categoryMap.get(tx.category)) {
              case (?total) { total };
              case (null) { 0.0 };
            };
            categoryMap.add(tx.category, currentTotal + tx.amount);
          };
        };
      };
      case (null) {};
    };

    let result = Array.tabulate(
      categoryMap.size(),
      func(i : Nat) : CategoryTotal {
        let entries = categoryMap.entries().toArray();
        let (category, total) = entries[i];
        { category; total };
      },
    );

    result;
  };
};
