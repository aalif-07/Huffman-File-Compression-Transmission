#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BYTE_RANGE 256

// Huffman Tree Node
typedef struct Node {
    unsigned char ch;
    int freq;
    struct Node *left, *right;
} Node;

// Min-Heap
typedef struct {
    Node **arr;
    int size;
} MinHeap;

// Function prototypes
Node* create_node(unsigned char ch, int freq, Node* left, Node* right);
MinHeap* create_minheap(int capacity);
void insert_heap(MinHeap* heap, Node* node);
Node* extract_min(MinHeap* heap);
void heapify(MinHeap* heap, int idx);
void build_codes(Node* root, char* code, int depth, char codes[BYTE_RANGE][BYTE_RANGE]);

// =================== Huffman Compression ===================
Node* create_node(unsigned char ch, int freq, Node* left, Node* right) {
    Node* node = (Node*)malloc(sizeof(Node));
    node->ch = ch;
    node->freq = freq;
    node->left = left;
    node->right = right;
    return node;
}

MinHeap* create_minheap(int capacity) {
    MinHeap* heap = (MinHeap*)malloc(sizeof(MinHeap));
    heap->arr = (Node**)malloc(capacity * sizeof(Node*));
    heap->size = 0;
    return heap;
}

void insert_heap(MinHeap* heap, Node* node) {
    int i = heap->size++;
    heap->arr[i] = node;
    while (i && heap->arr[(i-1)/2]->freq > heap->arr[i]->freq) {
        Node* temp = heap->arr[i];
        heap->arr[i] = heap->arr[(i-1)/2];
        heap->arr[(i-1)/2] = temp;
        i = (i-1)/2;
    }
}

void heapify(MinHeap* heap, int idx) {
    int smallest = idx;
    int l = 2*idx + 1;
    int r = 2*idx + 2;

    if (l < heap->size && heap->arr[l]->freq < heap->arr[smallest]->freq) smallest = l;
    if (r < heap->size && heap->arr[r]->freq < heap->arr[smallest]->freq) smallest = r;

    if (smallest != idx) {
        Node* temp = heap->arr[idx];
        heap->arr[idx] = heap->arr[smallest];
        heap->arr[smallest] = temp;
        heapify(heap, smallest);
    }
}

Node* extract_min(MinHeap* heap) {
    Node* temp = heap->arr[0];
    heap->arr[0] = heap->arr[--heap->size];
    heapify(heap, 0);
    return temp;
}

void build_codes(Node* root, char* code, int depth, char codes[BYTE_RANGE][BYTE_RANGE]) {
    if (!root->left && !root->right) {
        code[depth] = '\0';
        strcpy(codes[root->ch], code);
        return;
    }
    if (root->left) {
        code[depth] = '0';
        build_codes(root->left, code, depth+1, codes);
    }
    if (root->right) {
        code[depth] = '1';
        build_codes(root->right, code, depth+1, codes);
    }
}

// =================== Main Compression ===================
int main(int argc, char *argv[]) {
    if (argc != 3) {
        printf("Usage: %s <input> <output>\n", argv[0]);
        return 1;
    }

    FILE *in = fopen(argv[1], "rb");
    if (!in) { perror("Input"); return 1; }

    int freq[BYTE_RANGE] = {0};
    int c;
    while ((c = fgetc(in)) != EOF) freq[c]++;
    rewind(in);

    // Build heap
    MinHeap* heap = create_minheap(BYTE_RANGE);
    for (int i=0; i<BYTE_RANGE; i++) {
        if (freq[i]) insert_heap(heap, create_node(i, freq[i], NULL, NULL));
    }

    // Build Huffman Tree
    while (heap->size > 1) {
        Node* left = extract_min(heap);
        Node* right = extract_min(heap);
        Node* merged = create_node(0, left->freq+right->freq, left, right);
        insert_heap(heap, merged);
    }
    Node* root = extract_min(heap);

    // Build codes
    char codes[BYTE_RANGE][BYTE_RANGE] = {{0}};
    char temp[BYTE_RANGE];
    build_codes(root, temp, 0, codes);

    // Write compressed file
    FILE *out = fopen(argv[2], "wb");
    if (!out) { perror("Output"); return 1; }

    // Write frequency table (for decompression)
    fwrite(freq, sizeof(int), BYTE_RANGE, out);

    // Encode data
    unsigned char buf = 0;
    int bits = 0;
    while ((c = fgetc(in)) != EOF) {
        char* code = codes[c];
        for (int i=0; code[i]; i++) {
            buf = buf << 1 | (code[i] - '0');
            bits++;
            if (bits == 8) {
                fputc(buf, out);
                buf = 0;
                bits = 0;
            }
        }
    }
    if (bits > 0) {
        buf <<= (8 - bits);
        fputc(buf, out);
    }

    fclose(in);
    fclose(out);
    printf("Compressed successfully!\n");
    return 0;
}
