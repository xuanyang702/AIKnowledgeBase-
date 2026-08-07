#!/usr/bin/env python3
"""使用本地BGE模型将标准输入编码为配置维度的JSON向量。"""

import json
import os
import sys


def main():
    from sentence_transformers import SentenceTransformer

    model_path = os.environ.get("BGE_MODEL", "BAAI/bge-large-zh-v1.5")
    text = sys.stdin.read()
    vector = SentenceTransformer(model_path).encode(
        text,
        normalize_embeddings=True,
        show_progress_bar=False,
    ).tolist()
    expected_dimension = int(os.environ.get("BGE_EMBEDDING_DIMENSION", "1024"))
    if len(vector) != expected_dimension:
        raise ValueError(
            f"本地模型输出维度无效：{len(vector)}，应为 {expected_dimension}"
        )
    json.dump([float(value) for value in vector], sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
