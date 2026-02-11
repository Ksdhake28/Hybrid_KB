

## Q: Can a user access account balance without authentication
System Constraints (God Mode):

# Constraint from policies.txt
All banking APIs must enforce JWT authentication.
Account balance data is confidential.
Requests without valid tokens must be rejected.

Retrieved Contexts:

Question: Can a user access account balance without authentication
Synthesized Answer (stub):
- This agent considers constraints above and cites 0 references.
- Replace this with LLM call in production.


## Q: Can a user access account balance without authentication
System Constraints (God Mode):

# Constraint from policies.txt
All banking APIs must enforce JWT authentication.
Account balance data is confidential.
Requests without valid tokens must be rejected.

Retrieved Contexts:
[1] role,endpoint,requires_authentication,can_view_balance,can_transfer_funds
admin,/balance,yes,yes,yes
admin,/transfer,yes,yes,yes
customer,/balance,yes,yes,no
customer,/transfer,yes,no,yes
guest,/balance,yes,no,no
guest,/transfer,yes,no,no

Question: Can a user access account balance without authentication
Synthesized Answer (stub):
- This agent considers constraints above and cites 1 references.
- Replace this with LLM call in production.


## Q: hi
System Constraints (God Mode):
(none)

Retrieved Contexts:
[1] #include <iostream>
#include <string>
#include "My_stack.h"
using namespace std;
struct Nodeptr{  //struct of Nodeptr
	char data;
	Nodeptr* Rchild;
	Nodeptr* Lchild;
};
class ExpTree{  
	private:
		Nodeptr* T;  // T variable to perform operations
	public:
		ExpTree(){ //constructor to initilize T variable
			T = NULL;
		}
		Nodeptr* getAddress(){ //function which returns address of T variable
			return T;
		}
		void create_ET();
		void Recursive_Inorder(Nodeptr* root);
		void Recursive_Preorder(Nodeptr* root);
		void Recursive_Postorder(Nodeptr* root);
		void Inorder(Nodeptr* root);
		void Preorder(Nodeptr* root);
		void Postorder(Nodeptr* root);
};
void ExpTree :: create_ET(){  //creation of expression tree
	My_stack<Nodeptr*> st;
	string postfix;
	cout<<"Enter the postfix expression:";
	cin>>postfix;
	for(int i = 0; i < postfix.length(); i++){
		if(isalpha(postfix[i])){
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = NULL;
			n1 -> Lchild = NULL;
			st.push(n1);
		}
		else{
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = st.peep();
			st.pop();
			n1 -> Lchild = 
[2] st.peep();
			st.pop();
			st.push(n1);
		}
	}
	T = st.peep();
}
void ExpTree :: Recursive_Inorder(Nodeptr* root){ //recursive inorder traversal
	if(root != NULL){
		Recursive_Inorder(root -> Lchild);
		cout<<root -> data;
		Recursive_Inorder(root -> Rchild);
	}
} 
void ExpTree :: Recursive_Preorder(Nodeptr* root){ //recursive preorder traversal
	if(root != NULL){
		cout<<root -> data;
		Recursive_Preorder(root -> Lchild);
		Recursive_Preorder(root -> Rchild);
	}
	
}
void ExpTree :: Recursive_Postorder(Nodeptr* root){ //recursive postorder traaversal
	if(root != NULL){
		Recursive_Postorder(root -> Lchild);
		Recursive_Postorder(root -> Rchild);
		cout<<root -> data;
	}
}
void ExpTree :: Inorder(Nodeptr* T){ // non-recursive inorder traversal
	My_stack<Nodeptr*> in_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	do{
		while(root != NULL){
			in_st.push(root);
			root = root ->Lchild;
		}
		if(!in_st.isEmpty()){
			root = in_st.peep();
			in_st.pop();
			cout<<root -> data;
			root = root ->Rchild;
		}
	}while(root != NULL || in_st.isEmpty() == false);
}
void ExpTree :: Preorder(Nodeptr* T){  //non-rec
[3] ursive preorder traversal
	My_stack<Nodeptr*> pre_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	else{
		Nodeptr* root = T;
		pre_st.push(root);
		do{
			root = pre_st.peep();
			pre_st.pop();
			while(root != NULL){
				cout<<root -> data;
				if(root->Rchild != NULL){
					pre_st.push(root->Rchild);
				}
				root = root ->Lchild;
			}
		}while(pre_st.isEmpty() == false);
	}
}
void ExpTree :: Postorder(Nodeptr* T){ //non-recursive postorder traversal
	My_stack<Nodeptr*> post_st;
	Nodeptr* prev_node;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	post_st.push(root);
	while(!post_st.isEmpty()){
		root = post_st.peep();
		post_st.pop();
		if(root->Rchild == NULL && root->Lchild == NULL){
			prev_node = root;
			cout<<root->data;
		}
		else{
			if(root->Rchild == prev_node || root->Lchild == prev_node){
				cout<<root->data;
			}
			else{
				post_st.push(root);
				if(root->Rchild)  post_st.push(root->Rchild);
				if(root->Lchild)  post_st.push(root->Lchild);
			}
		}
		prev_node = root;
	}
}
int main(){
	ExpTree obj;
	int trav, choice1, choice2;
	cout<<"\t\tEXPRESSION TREE CONVERTOR\n"
[4] ;
	obj.create_ET();
	Nodeptr* adrs = obj.getAddress();
	do{
		cout<<"Choose:  1). Recursive\t2). Non-Recursive\t3). EXIT\n";
		cout<<"Enter your choice:";
		cin>>trav;
		switch (trav){
			case 1:
				cout<<"***************RECURSIVE******************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice1;
					switch (choice1)
					{
					case 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Recursive_Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Recursive_Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Recursive_Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice1 != 4);
				break;
			case 2:
				cout<<"*************NON_RECURSIVE***************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice2;
					switch (choice2)
					{
					cas
[5] e 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice2 != 4);
				break;
			case 3:
				cout<<"Thank you for using!!!";
				break;
			default :
				cout<<"Choose appriopriate traversal.Try again\n";
				break;
		}
	}while(trav != 3);
	return 0;
}


/*
------------------------OUTPUT------------------------------

                EXPRESSION TREE CONVERTOR

Question: hi
Synthesized Answer (stub):
- This agent considers constraints above and cites 5 references.
- Replace this with LLM call in production.


## Q: JWT
System Constraints (God Mode):
(none)

Retrieved Contexts:
[1] #include <iostream>
#include <string>
#include "My_stack.h"
using namespace std;
struct Nodeptr{  //struct of Nodeptr
	char data;
	Nodeptr* Rchild;
	Nodeptr* Lchild;
};
class ExpTree{  
	private:
		Nodeptr* T;  // T variable to perform operations
	public:
		ExpTree(){ //constructor to initilize T variable
			T = NULL;
		}
		Nodeptr* getAddress(){ //function which returns address of T variable
			return T;
		}
		void create_ET();
		void Recursive_Inorder(Nodeptr* root);
		void Recursive_Preorder(Nodeptr* root);
		void Recursive_Postorder(Nodeptr* root);
		void Inorder(Nodeptr* root);
		void Preorder(Nodeptr* root);
		void Postorder(Nodeptr* root);
};
void ExpTree :: create_ET(){  //creation of expression tree
	My_stack<Nodeptr*> st;
	string postfix;
	cout<<"Enter the postfix expression:";
	cin>>postfix;
	for(int i = 0; i < postfix.length(); i++){
		if(isalpha(postfix[i])){
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = NULL;
			n1 -> Lchild = NULL;
			st.push(n1);
		}
		else{
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = st.peep();
			st.pop();
			n1 -> Lchild = 
[2] st.peep();
			st.pop();
			st.push(n1);
		}
	}
	T = st.peep();
}
void ExpTree :: Recursive_Inorder(Nodeptr* root){ //recursive inorder traversal
	if(root != NULL){
		Recursive_Inorder(root -> Lchild);
		cout<<root -> data;
		Recursive_Inorder(root -> Rchild);
	}
} 
void ExpTree :: Recursive_Preorder(Nodeptr* root){ //recursive preorder traversal
	if(root != NULL){
		cout<<root -> data;
		Recursive_Preorder(root -> Lchild);
		Recursive_Preorder(root -> Rchild);
	}
	
}
void ExpTree :: Recursive_Postorder(Nodeptr* root){ //recursive postorder traaversal
	if(root != NULL){
		Recursive_Postorder(root -> Lchild);
		Recursive_Postorder(root -> Rchild);
		cout<<root -> data;
	}
}
void ExpTree :: Inorder(Nodeptr* T){ // non-recursive inorder traversal
	My_stack<Nodeptr*> in_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	do{
		while(root != NULL){
			in_st.push(root);
			root = root ->Lchild;
		}
		if(!in_st.isEmpty()){
			root = in_st.peep();
			in_st.pop();
			cout<<root -> data;
			root = root ->Rchild;
		}
	}while(root != NULL || in_st.isEmpty() == false);
}
void ExpTree :: Preorder(Nodeptr* T){  //non-rec
[3] ursive preorder traversal
	My_stack<Nodeptr*> pre_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	else{
		Nodeptr* root = T;
		pre_st.push(root);
		do{
			root = pre_st.peep();
			pre_st.pop();
			while(root != NULL){
				cout<<root -> data;
				if(root->Rchild != NULL){
					pre_st.push(root->Rchild);
				}
				root = root ->Lchild;
			}
		}while(pre_st.isEmpty() == false);
	}
}
void ExpTree :: Postorder(Nodeptr* T){ //non-recursive postorder traversal
	My_stack<Nodeptr*> post_st;
	Nodeptr* prev_node;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	post_st.push(root);
	while(!post_st.isEmpty()){
		root = post_st.peep();
		post_st.pop();
		if(root->Rchild == NULL && root->Lchild == NULL){
			prev_node = root;
			cout<<root->data;
		}
		else{
			if(root->Rchild == prev_node || root->Lchild == prev_node){
				cout<<root->data;
			}
			else{
				post_st.push(root);
				if(root->Rchild)  post_st.push(root->Rchild);
				if(root->Lchild)  post_st.push(root->Lchild);
			}
		}
		prev_node = root;
	}
}
int main(){
	ExpTree obj;
	int trav, choice1, choice2;
	cout<<"\t\tEXPRESSION TREE CONVERTOR\n"
[4] ;
	obj.create_ET();
	Nodeptr* adrs = obj.getAddress();
	do{
		cout<<"Choose:  1). Recursive\t2). Non-Recursive\t3). EXIT\n";
		cout<<"Enter your choice:";
		cin>>trav;
		switch (trav){
			case 1:
				cout<<"***************RECURSIVE******************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice1;
					switch (choice1)
					{
					case 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Recursive_Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Recursive_Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Recursive_Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice1 != 4);
				break;
			case 2:
				cout<<"*************NON_RECURSIVE***************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice2;
					switch (choice2)
					{
					cas
[5] e 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice2 != 4);
				break;
			case 3:
				cout<<"Thank you for using!!!";
				break;
			default :
				cout<<"Choose appriopriate traversal.Try again\n";
				break;
		}
	}while(trav != 3);
	return 0;
}


/*
------------------------OUTPUT------------------------------

                EXPRESSION TREE CONVERTOR

Question: JWT
Synthesized Answer (stub):
- This agent considers constraints above and cites 5 references.
- Replace this with LLM call in production.


## Q: JWT
System Constraints (God Mode):
(none)

Retrieved Contexts:
[1] #include <iostream>
#include <string>
#include "My_stack.h"
using namespace std;
struct Nodeptr{  //struct of Nodeptr
	char data;
	Nodeptr* Rchild;
	Nodeptr* Lchild;
};
class ExpTree{  
	private:
		Nodeptr* T;  // T variable to perform operations
	public:
		ExpTree(){ //constructor to initilize T variable
			T = NULL;
		}
		Nodeptr* getAddress(){ //function which returns address of T variable
			return T;
		}
		void create_ET();
		void Recursive_Inorder(Nodeptr* root);
		void Recursive_Preorder(Nodeptr* root);
		void Recursive_Postorder(Nodeptr* root);
		void Inorder(Nodeptr* root);
		void Preorder(Nodeptr* root);
		void Postorder(Nodeptr* root);
};
void ExpTree :: create_ET(){  //creation of expression tree
	My_stack<Nodeptr*> st;
	string postfix;
	cout<<"Enter the postfix expression:";
	cin>>postfix;
	for(int i = 0; i < postfix.length(); i++){
		if(isalpha(postfix[i])){
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = NULL;
			n1 -> Lchild = NULL;
			st.push(n1);
		}
		else{
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = st.peep();
			st.pop();
			n1 -> Lchild = 
[2] st.peep();
			st.pop();
			st.push(n1);
		}
	}
	T = st.peep();
}
void ExpTree :: Recursive_Inorder(Nodeptr* root){ //recursive inorder traversal
	if(root != NULL){
		Recursive_Inorder(root -> Lchild);
		cout<<root -> data;
		Recursive_Inorder(root -> Rchild);
	}
} 
void ExpTree :: Recursive_Preorder(Nodeptr* root){ //recursive preorder traversal
	if(root != NULL){
		cout<<root -> data;
		Recursive_Preorder(root -> Lchild);
		Recursive_Preorder(root -> Rchild);
	}
	
}
void ExpTree :: Recursive_Postorder(Nodeptr* root){ //recursive postorder traaversal
	if(root != NULL){
		Recursive_Postorder(root -> Lchild);
		Recursive_Postorder(root -> Rchild);
		cout<<root -> data;
	}
}
void ExpTree :: Inorder(Nodeptr* T){ // non-recursive inorder traversal
	My_stack<Nodeptr*> in_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	do{
		while(root != NULL){
			in_st.push(root);
			root = root ->Lchild;
		}
		if(!in_st.isEmpty()){
			root = in_st.peep();
			in_st.pop();
			cout<<root -> data;
			root = root ->Rchild;
		}
	}while(root != NULL || in_st.isEmpty() == false);
}
void ExpTree :: Preorder(Nodeptr* T){  //non-rec
[3] ursive preorder traversal
	My_stack<Nodeptr*> pre_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	else{
		Nodeptr* root = T;
		pre_st.push(root);
		do{
			root = pre_st.peep();
			pre_st.pop();
			while(root != NULL){
				cout<<root -> data;
				if(root->Rchild != NULL){
					pre_st.push(root->Rchild);
				}
				root = root ->Lchild;
			}
		}while(pre_st.isEmpty() == false);
	}
}
void ExpTree :: Postorder(Nodeptr* T){ //non-recursive postorder traversal
	My_stack<Nodeptr*> post_st;
	Nodeptr* prev_node;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	post_st.push(root);
	while(!post_st.isEmpty()){
		root = post_st.peep();
		post_st.pop();
		if(root->Rchild == NULL && root->Lchild == NULL){
			prev_node = root;
			cout<<root->data;
		}
		else{
			if(root->Rchild == prev_node || root->Lchild == prev_node){
				cout<<root->data;
			}
			else{
				post_st.push(root);
				if(root->Rchild)  post_st.push(root->Rchild);
				if(root->Lchild)  post_st.push(root->Lchild);
			}
		}
		prev_node = root;
	}
}
int main(){
	ExpTree obj;
	int trav, choice1, choice2;
	cout<<"\t\tEXPRESSION TREE CONVERTOR\n"
[4] ;
	obj.create_ET();
	Nodeptr* adrs = obj.getAddress();
	do{
		cout<<"Choose:  1). Recursive\t2). Non-Recursive\t3). EXIT\n";
		cout<<"Enter your choice:";
		cin>>trav;
		switch (trav){
			case 1:
				cout<<"***************RECURSIVE******************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice1;
					switch (choice1)
					{
					case 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Recursive_Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Recursive_Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Recursive_Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice1 != 4);
				break;
			case 2:
				cout<<"*************NON_RECURSIVE***************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice2;
					switch (choice2)
					{
					cas
[5] e 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice2 != 4);
				break;
			case 3:
				cout<<"Thank you for using!!!";
				break;
			default :
				cout<<"Choose appriopriate traversal.Try again\n";
				break;
		}
	}while(trav != 3);
	return 0;
}


/*
------------------------OUTPUT------------------------------

                EXPRESSION TREE CONVERTOR

Question: JWT
Synthesized Answer (stub):
- This agent considers constraints above and cites 5 references.
- Replace this with LLM call in production.


## Q: JWT
System Constraints (God Mode):
(none)

Retrieved Contexts:
[1] #include <iostream>
#include <string>
#include "My_stack.h"
using namespace std;
struct Nodeptr{  //struct of Nodeptr
	char data;
	Nodeptr* Rchild;
	Nodeptr* Lchild;
};
class ExpTree{  
	private:
		Nodeptr* T;  // T variable to perform operations
	public:
		ExpTree(){ //constructor to initilize T variable
			T = NULL;
		}
		Nodeptr* getAddress(){ //function which returns address of T variable
			return T;
		}
		void create_ET();
		void Recursive_Inorder(Nodeptr* root);
		void Recursive_Preorder(Nodeptr* root);
		void Recursive_Postorder(Nodeptr* root);
		void Inorder(Nodeptr* root);
		void Preorder(Nodeptr* root);
		void Postorder(Nodeptr* root);
};
void ExpTree :: create_ET(){  //creation of expression tree
	My_stack<Nodeptr*> st;
	string postfix;
	cout<<"Enter the postfix expression:";
	cin>>postfix;
	for(int i = 0; i < postfix.length(); i++){
		if(isalpha(postfix[i])){
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = NULL;
			n1 -> Lchild = NULL;
			st.push(n1);
		}
		else{
			Nodeptr* n1;
			n1 = new(Nodeptr);
			n1 -> data = postfix[i];
			n1 -> Rchild = st.peep();
			st.pop();
			n1 -> Lchild = 
[2] st.peep();
			st.pop();
			st.push(n1);
		}
	}
	T = st.peep();
}
void ExpTree :: Recursive_Inorder(Nodeptr* root){ //recursive inorder traversal
	if(root != NULL){
		Recursive_Inorder(root -> Lchild);
		cout<<root -> data;
		Recursive_Inorder(root -> Rchild);
	}
} 
void ExpTree :: Recursive_Preorder(Nodeptr* root){ //recursive preorder traversal
	if(root != NULL){
		cout<<root -> data;
		Recursive_Preorder(root -> Lchild);
		Recursive_Preorder(root -> Rchild);
	}
	
}
void ExpTree :: Recursive_Postorder(Nodeptr* root){ //recursive postorder traaversal
	if(root != NULL){
		Recursive_Postorder(root -> Lchild);
		Recursive_Postorder(root -> Rchild);
		cout<<root -> data;
	}
}
void ExpTree :: Inorder(Nodeptr* T){ // non-recursive inorder traversal
	My_stack<Nodeptr*> in_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	do{
		while(root != NULL){
			in_st.push(root);
			root = root ->Lchild;
		}
		if(!in_st.isEmpty()){
			root = in_st.peep();
			in_st.pop();
			cout<<root -> data;
			root = root ->Rchild;
		}
	}while(root != NULL || in_st.isEmpty() == false);
}
void ExpTree :: Preorder(Nodeptr* T){  //non-rec
[3] ursive preorder traversal
	My_stack<Nodeptr*> pre_st;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	else{
		Nodeptr* root = T;
		pre_st.push(root);
		do{
			root = pre_st.peep();
			pre_st.pop();
			while(root != NULL){
				cout<<root -> data;
				if(root->Rchild != NULL){
					pre_st.push(root->Rchild);
				}
				root = root ->Lchild;
			}
		}while(pre_st.isEmpty() == false);
	}
}
void ExpTree :: Postorder(Nodeptr* T){ //non-recursive postorder traversal
	My_stack<Nodeptr*> post_st;
	Nodeptr* prev_node;
	if(T == NULL){
		cout<<"Tree is empty\n";
		return;
	}
	Nodeptr* root = T;
	post_st.push(root);
	while(!post_st.isEmpty()){
		root = post_st.peep();
		post_st.pop();
		if(root->Rchild == NULL && root->Lchild == NULL){
			prev_node = root;
			cout<<root->data;
		}
		else{
			if(root->Rchild == prev_node || root->Lchild == prev_node){
				cout<<root->data;
			}
			else{
				post_st.push(root);
				if(root->Rchild)  post_st.push(root->Rchild);
				if(root->Lchild)  post_st.push(root->Lchild);
			}
		}
		prev_node = root;
	}
}
int main(){
	ExpTree obj;
	int trav, choice1, choice2;
	cout<<"\t\tEXPRESSION TREE CONVERTOR\n"
[4] ;
	obj.create_ET();
	Nodeptr* adrs = obj.getAddress();
	do{
		cout<<"Choose:  1). Recursive\t2). Non-Recursive\t3). EXIT\n";
		cout<<"Enter your choice:";
		cin>>trav;
		switch (trav){
			case 1:
				cout<<"***************RECURSIVE******************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice1;
					switch (choice1)
					{
					case 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Recursive_Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Recursive_Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Recursive_Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice1 != 4);
				break;
			case 2:
				cout<<"*************NON_RECURSIVE***************\n";
				do{
					cout<<"Choose: 1). Inorder\t2).Preorder\t3).Postorder\t4). EXIT\n";
					cout<<"Enter your choice:";
					cin>>choice2;
					switch (choice2)
					{
					cas
[5] e 1:
						cout<<"INORDER EXPRESSION: ";
						obj.Inorder(adrs);
						cout<<endl;
						break;
					case 2:
						cout<<"PREORDER EXPRESSION: ";
						obj.Preorder(adrs);
						cout<<endl;
						break;
					case 3:
						cout<<"POSTORDER EXPRESSION: ";
						obj.Postorder(adrs);
						cout<<endl;
						break;
					case 4:
						break;
					default:
						cout<<"Enter appropriate choice.TRY AGAIN\n";
						break;
				}
				}while(choice2 != 4);
				break;
			case 3:
				cout<<"Thank you for using!!!";
				break;
			default :
				cout<<"Choose appriopriate traversal.Try again\n";
				break;
		}
	}while(trav != 3);
	return 0;
}


/*
------------------------OUTPUT------------------------------

                EXPRESSION TREE CONVERTOR

Question: JWT
Synthesized Answer (stub):
- This agent considers constraints above and cites 5 references.
- Replace this with LLM call in production.
