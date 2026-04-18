#include <stdio.h>
#include <stdlib.h>

#define BYTE_RANGE 256

typedef struct Node {
    unsigned char ch;
    int freq;
    struct Node *left, *right;
} Node;

typedef struct {
    Node **arr;
    int size;
} MinHeap;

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

int main(int argc, char *argv[]) {
    if (argc != 3) {
        printf("Usage: %s <input.huff> <output>\n", argv[0]);
        return 1;
    }

    FILE *in = fopen(argv[1], "rb");
    if (!in) { perror("Input"); return 1; }

    int freq[BYTE_RANGE];
    fread(freq, sizeof(int), BYTE_RANGE, in);

    MinHeap* heap = create_minheap(BYTE_RANGE);
    for (int i=0; i<BYTE_RANGE; i++) {
        if (freq[i]) insert_heap(heap, create_node(i, freq[i], NULL, NULL));
    }
    while (heap->size > 1) {
        Node* left = extract_min(heap);
        Node* right = extract_min(heap);
        Node* merged = create_node(0, left->freq+right->freq, left, right);
        insert_heap(heap, merged);
    }
    Node* root = extract_min(heap);

    FILE *out = fopen(argv[2], "wb");
    if (!out) { perror("Output"); return 1; }

    Node* cur = root;
    int c;
    int total = 0;
    for (int i=0; i<BYTE_RANGE; i++) total += freq[i];

    int written = 0;
    while ((c = fgetc(in)) != EOF) {
        for (int i=7; i>=0; i--) {
            int bit = (c >> i) & 1;
            cur = (bit == 0) ? cur->left : cur->right;
            if (!cur->left && !cur->right) {
                fputc(cur->ch, out);
                written++;
                if (written == total) break;
                cur = root;
            }
        }
    }

    fclose(in);
    fclose(out);
    printf("Decompressed successfully!\n");
    return 0;
}
