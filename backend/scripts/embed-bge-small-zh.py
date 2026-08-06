#!/usr/bin/env python3
"""使用本地 bge-small-zh-v1.5 将标准输入编码为 512 维 JSON 向量。"""

import json
import os
import sys


def main():
    from sentence_transformers import SentenceTransformer

    model_path = os.environ.get("BGE_SMALL_ZH_V15_MODEL", "BAAI/bge-small-zh-v1.5")
    text = sys.stdin.read()
    model = SentenceTransformer(model_path)
    vector = model.encode(text, normalize_embeddings=True).tolist()
    if len(vector) != 512:
        raise ValueError(f"本地模型输出维度无效：{len(vector)}，应为 512")
    json.dump([float(value) for value in vector], sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
